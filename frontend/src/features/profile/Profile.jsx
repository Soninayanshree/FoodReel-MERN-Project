import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import {
  LuBookmark,
  LuCalendar,
  LuCamera,
  LuClapperboard,
  LuLogOut,
  LuMail,
  LuMapPin,
  LuPencil,
  LuPhone,
  LuPlay,
  LuStore,
  LuUser,
} from "react-icons/lu";
import {
  useGetCurrentFoodPartnerQuery,
  useGetCurrentUserQuery,
  usePartnerLogoutMutation,
  useUpdateCurrentFoodPartnerMutation,
  useUpdateCurrentUserMutation,
  useUserLogoutMutation,
} from "../../store/apiSlice";
import { clearAuth, setAuth } from "../../store/authSlice";
import LogoutConfirmModal from "../../components/LogoutConfirmModal";
import Button from "../../components/common/Button";
import { ROLES } from "../../constants/roles.constant";

const ROLE_FIELDS = {
  user: [
    { name: "fullName", label: "Full Name", placeholder: "Enter your full name", minLength: 2, maxLength: 80, colSpan: "sm:col-span-2" },
  ],
  partner: [
    { name: "name", label: "Owner Name", placeholder: "Enter owner name", minLength: 2, maxLength: 80 },
    { name: "businessName", label: "Restaurant / Cafe Name", placeholder: "Enter restaurant or cafe name", minLength: 2, maxLength: 60, optionalIfEmpty: true },
    { name: "contact", label: "Contact Number", placeholder: "10-digit mobile number", minLength: 10, maxLength: 10, inputMode: "numeric", numericOnly: true },
    { name: "address", label: "Business Address", placeholder: "Enter business address", minLength: 0, maxLength: 150, optionalIfEmpty: true, allowEmptySubmit: true, colSpan: "sm:col-span-2" },
  ],
};

const QUICK_ACTIONS = {
  user: [
    { to: "/saved", label: "View Saved Reels", icon: LuBookmark, primary: true },
    { to: "/reels", label: "Explore Reels", icon: LuPlay },
  ],
  partner: [
    { to: "/create-food", label: "Create Food Reel", icon: LuClapperboard, primary: true },
    { to: "/my-reels", label: "Manage My Reels", icon: LuClapperboard },
    { to: "/dashboard", label: "Dashboard", icon: LuStore },
  ],
};

const Avatar = ({ src, alt, fallback, size = "w-16 h-16 sm:w-20 sm:h-20 text-2xl sm:text-3xl" }) => (
  <div className={`${size} rounded-full border-[3px] border-brand bg-cream flex items-center justify-center font-extrabold text-brand-deep shrink-0 overflow-hidden`}>
    {src ? <img src={src} alt={alt} className="w-full h-full object-cover" /> : fallback}
  </div>
);

const StatusCard = ({ icon: Icon, title, message, ctaTo, ctaLabel }) => (
  <div className="max-w-md mx-auto bg-white rounded-2xl border border-[var(--color-border)] p-8 text-center shadow-sm">
    {Icon && (
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cream text-brand-deep mb-4">
        <Icon className="w-6 h-6" />
      </div>
    )}
    <h2 className="text-lg font-extrabold text-navy">{title}</h2>
    <p className="mt-1.5 text-sm text-muted-text">{message}</p>
    {ctaTo && (
      <Button to={ctaTo} variant="primary" size="md" className="mt-5 px-6 text-sm shadow-none">
        {ctaLabel}
      </Button>
    )}
  </div>
);

const Profile = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);

  const isUser = role === ROLES.USER;
  const isPartner = role === ROLES.FOOD_PARTNER;

  const userQuery = useGetCurrentUserQuery(undefined, { skip: !isUser });
  const partnerQuery = useGetCurrentFoodPartnerQuery(undefined, { skip: !isPartner });
  const activeQuery = isPartner ? partnerQuery : userQuery;

  const profile = role ? activeQuery.data : null;
  const isLoading = role ? activeQuery.isLoading : false;
  const error = role ? activeQuery.error : null;

  const [userLogout, { isLoading: isUserOut }] = useUserLogoutMutation();
  const [partnerLogout, { isLoading: isPartnerOut }] = usePartnerLogoutMutation();
  const [updateUser, { isLoading: isUpdatingUser }] = useUpdateCurrentUserMutation();
  const [updatePartner, { isLoading: isUpdatingPartner }] = useUpdateCurrentFoodPartnerMutation();

  const [isEditing, setIsEditing] = useState(false);
  const [formValues, setFormValues] = useState({});
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const displayName = isPartner
    ? profile?.businessName || profile?.name
    : profile?.fullName;
  const initial = displayName?.charAt(0)?.toUpperCase() || "R";
  const isUnauthorized = !role || error?.status === 401;
  const isUpdating = isUpdatingUser || isUpdatingPartner;
  const editFields = isPartner ? ROLE_FIELDS.partner : ROLE_FIELDS.user;

  const handleStartEdit = () => {
    const initialValues = Object.fromEntries(editFields.map((f) => [f.name, profile?.[f.name] || ""]));
    setFormValues(initialValues);
    setImagePreview(profile?.profileImage || "");
    setImageFile(null);
    setIsEditing(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please select a valid image (JPG, PNG, or WebP).");
    if (file.size > 5 * 1024 * 1024) return toast.error("Image size must be 5 MB or less.");
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" && setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (isUpdating) return;

    for (const f of editFields) {
      const trimmedVal = (formValues[f.name] || "").trim();
      if (f.optionalIfEmpty && !trimmedVal) continue;
      if (f.name === "contact" && !/^[6-9]\d{9}$/.test(trimmedVal)) {
        return toast.error("Enter a valid 10-digit Indian mobile number starting with 6-9.");
      }
      if (trimmedVal.length < f.minLength) {
        return toast.error(`${f.label} must be at least ${f.minLength} characters.`);
      }
      if (f.maxLength && trimmedVal.length > f.maxLength) {
        return toast.error(`${f.label} must be under ${f.maxLength} characters.`);
      }
    }

    try {
      const formData = new FormData();
      editFields.forEach((f) => {
        const val = (formValues[f.name] || "").trim();
        if (f.optionalIfEmpty && !val && !f.allowEmptySubmit) return;
        formData.append(f.name, val);
      });
      if (imageFile) formData.append("profileImage", imageFile);

      if (isPartner) {
        const res = await updatePartner(formData).unwrap();
        if (res?.foodPartner) {
          dispatch(
            setAuth({
              role: res.foodPartner.role || ROLES.FOOD_PARTNER,
              user: res.foodPartner,
            })
          );
        }
        toast.success(res?.message || "Profile updated successfully");
      } else {
        const res = await updateUser(formData).unwrap();
        if (res?.user) {
          dispatch(
            setAuth({
              role: res.user.role || ROLES.USER,
              user: res.user,
            })
          );
        }
        toast.success(res?.message || "Profile updated successfully");
      }
      setImageFile(null);
      setIsEditing(false);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update profile.");
    }
  };

  const handleLogout = async () => {
    try {
      await (isPartner ? partnerLogout : userLogout)().unwrap();
    } catch {
      // ignore if cookie already expired
    } finally {
      dispatch(clearAuth());
      toast.success("Logged out successfully");
      setLogoutModalOpen(false);
      navigate("/");
    }
  };

  const infoItems = profile
    ? [
      { icon: LuMail, label: "Email", value: profile.email, breakAll: true },
      isUser && profile.createdAt && {
        icon: LuCalendar,
        label: "Member Since",
        value: new Date(profile.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      },
      isPartner && profile.businessName && { icon: LuStore, label: "Restaurant / Cafe Name", value: profile.businessName },
      isPartner && profile.contact && { icon: LuPhone, label: "Contact Number", value: profile.contact },
      isPartner && profile.address && { icon: LuMapPin, label: "Business Address", value: profile.address, span: "sm:col-span-2" },
    ].filter(Boolean)
    : [];

  return (
    <div className="min-h-[calc(100dvh-72px)] bg-cream pt-8 pb-16 md:pt-12 md:pb-20">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="h-9 w-9 rounded-full border-4 border-brand/30 border-t-brand animate-spin" />
            <p className="text-sm font-semibold text-muted-text">Loading your profile...</p>
          </div>
        )}

        {!isLoading && isUnauthorized && (
          <StatusCard
            icon={LuUser}
            title="Sign in to view your profile"
            message="Login as a Food Lover or Food Partner to access your account details."
            ctaTo="/auth"
            ctaLabel="Login / Register"
          />
        )}

        {!isLoading && !isUnauthorized && error && (
          <StatusCard
            title="Failed to load profile"
            message={error?.data?.message || "We couldn't load this profile."}
          />
        )}

        {!isLoading && !isUnauthorized && !error && profile && (
          <div className="max-w-3xl mx-auto bg-white border border-[var(--color-border)] rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-[var(--color-border)]">
              <div className="flex items-center gap-4 sm:gap-5">
                <Avatar src={profile.profileImage} alt={displayName} fallback={initial} />
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cream text-brand-deep text-[11px] font-bold mb-1.5">
                    {isPartner ? <LuStore className="w-3 h-3" /> : <LuUser className="w-3 h-3" />}
                    <span>{isPartner ? "Food Partner" : "Food Lover"}</span>
                  </span>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-navy truncate">{displayName}</h1>
                  <p className="text-xs sm:text-sm text-muted-text truncate">{profile.email}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
                {!isEditing && (
                  <Button type="button" variant="primary" size="sm" onClick={handleStartEdit} className="shadow-none">
                    <LuPencil className="w-3.5 h-3.5" /> Edit Profile
                  </Button>
                )}
                <Button type="button" variant="secondary" size="sm" onClick={() => setLogoutModalOpen(true)}>
                  <LuLogOut className="w-3.5 h-3.5" /> Logout
                </Button>
              </div>
            </div>

            {isEditing && (
              <form onSubmit={handleSaveProfile} className="mt-6 p-4 sm:p-5 rounded-2xl bg-cream-light border border-[var(--color-border)] space-y-4">
                <div className="flex flex-wrap items-center gap-4">
                  <Avatar src={imagePreview} alt={formValues.name || formValues.fullName || "Profile"} fallback={initial} size="h-14 w-14 text-lg" />
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-cream border border-[var(--color-border)] text-navy text-xs font-bold cursor-pointer transition">
                    <LuCamera className="w-3.5 h-3.5 text-brand-deep" /> Change Photo
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} className="hidden" />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {editFields.map((field) => (
                    <div key={field.name} className={field.colSpan || ""}>
                      <label htmlFor={`edit-${field.name}`} className="block mb-1 text-xs font-bold text-navy">{field.label}</label>
                      <input
                        id={`edit-${field.name}`}
                        type={field.numericOnly ? "tel" : "text"}
                        inputMode={field.inputMode}
                        value={formValues[field.name] ?? ""}
                        onChange={(e) => {
                          const nextVal = field.numericOnly
                            ? e.target.value.replace(/\D/g, "").slice(0, field.maxLength)
                            : e.target.value;
                          setFormValues((prev) => ({ ...prev, [field.name]: nextVal }));
                        }}
                        placeholder={field.placeholder}
                        required={!field.optionalIfEmpty}
                        minLength={field.minLength}
                        maxLength={field.maxLength}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5">
                  <Button type="button" variant="outline" size="sm" disabled={isUpdating} onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="sm" disabled={isUpdating} className="px-5 shadow-xs">
                    {isUpdating ? "Saving..." : "Save"}
                  </Button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6">
              {infoItems.map(({ icon: Icon, label, value, span, breakAll }) => (
                <div key={label} className={`flex items-start gap-3 p-4 rounded-2xl bg-cream-light border border-[var(--color-border)] ${span || ""}`}>
                  <Icon className="w-4 h-4 text-brand-deep mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-text">{label}</p>
                    <p className={`text-sm font-semibold text-navy mt-0.5 ${breakAll ? "break-all" : ""}`}>{value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--color-border)]">
              {(isUser ? QUICK_ACTIONS.user : QUICK_ACTIONS.partner).map(({ to, label, icon: Icon, primary }) => (
                <Button key={to} to={to} variant={primary ? "primary" : "outline"} size="md" className="shadow-none">
                  <Icon className={`w-4 h-4 ${primary ? "" : "text-brand-deep"}`} />
                  <span>{label}</span>
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>

      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        isLoading={isUserOut || isPartnerOut}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleLogout}
      />
    </div>
  );
};

export default Profile;
