import React, { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import {
  LuArrowLeft,
  LuBookmark,
  LuCalendar,
  LuCamera,
  LuClapperboard,
  LuHeart,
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
  useGetPartnerProfileQuery,
  usePartnerLogoutMutation,
  useUpdateCurrentFoodPartnerMutation,
  useUpdateCurrentUserMutation,
  useUserLogoutMutation,
} from "../../store/apiSlice";
import { clearAuth, setAuth } from "../../store/authSlice";
import LogoutConfirmModal from "../../components/LogoutConfirmModal";

const ROLE_FIELDS = {
  user: [
    { name: "fullName", label: "Full Name", placeholder: "Enter your full name", minLength: 2, maxLength: 80, colSpan: "sm:col-span-2" },
  ],
  partner: [
    { name: "name", label: "Business Name", placeholder: "Enter business name", minLength: 2, maxLength: 80 },
    { name: "contact", label: "Contact Number", placeholder: "Enter contact number", minLength: 5, maxLength: 20 },
    { name: "address", label: "Business Address", placeholder: "Enter business address", minLength: 3, maxLength: 200, colSpan: "sm:col-span-2" },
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
      <Link to={ctaTo} className="mt-5 inline-block px-6 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-sm transition">
        {ctaLabel}
      </Link>
    )}
  </div>
);

const Profile = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);

  const isPublicView = Boolean(id);
  const isUser = !isPublicView && role === "user";
  const isPartner = !isPublicView && role === "partner";

  const publicQuery = useGetPartnerProfileQuery(id, { skip: !isPublicView });
  const userQuery = useGetCurrentUserQuery(undefined, { skip: !isUser });
  const partnerQuery = useGetCurrentFoodPartnerQuery(undefined, { skip: !isPartner });
  const activeQuery = isPublicView ? publicQuery : isPartner ? partnerQuery : userQuery;

  const profile = isPublicView || role ? activeQuery.data : null;
  const isLoading = isPublicView || role ? activeQuery.isLoading : false;
  const error = isPublicView || role ? activeQuery.error : null;

  const [userLogout, { isLoading: isUserOut }] = useUserLogoutMutation();
  const [partnerLogout, { isLoading: isPartnerOut }] = usePartnerLogoutMutation();
  const [updateUser, { isLoading: isUpdatingUser }] = useUpdateCurrentUserMutation();
  const [updatePartner, { isLoading: isUpdatingPartner }] = useUpdateCurrentFoodPartnerMutation();

  const [isEditing, setIsEditing] = useState(false);
  const [formValues, setFormValues] = useState({});
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const isPartnerReturn = role === "partner" || location.state?.from === "dashboard";
  const displayName = isPublicView || isPartner ? profile?.name : profile?.fullName;
  const initial = displayName?.charAt(0)?.toUpperCase() || "R";
  const isUnauthorized = (!isPublicView && !role) || error?.status === 401;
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
      if ((formValues[f.name] || "").trim().length < f.minLength) {
        return toast.error(`${f.label} must be at least ${f.minLength} characters.`);
      }
    }

    try {
      if (isPartner) {
        const formData = new FormData();
        editFields.forEach((f) => formData.append(f.name, (formValues[f.name] || "").trim()));
        if (imageFile) formData.append("profileImage", imageFile);
        const res = await updatePartner(formData).unwrap();
        if (res?.foodPartner) dispatch(setAuth({ role: "partner", user: res.foodPartner }));
        toast.success(res?.message || "Profile updated successfully");
      } else {
        const res = await updateUser({ fullName: (formValues.fullName || "").trim() }).unwrap();
        if (res?.user) dispatch(setAuth({ role: "user", user: res.user }));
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

  const videos = profile?.foodItems || [];
  const totalLikes = videos.reduce((sum, v) => sum + (v.likeCount || 0), 0);

  const infoItems = profile
    ? [
      { icon: LuMail, label: "Email", value: profile.email, breakAll: true },
      isUser && profile.createdAt && {
        icon: LuCalendar,
        label: "Member Since",
        value: new Date(profile.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      },
      isPartner && profile.contact && { icon: LuPhone, label: "Contact Number", value: profile.contact },
      isPartner && profile.address && { icon: LuMapPin, label: "Business Address", value: profile.address, span: "sm:col-span-2" },
    ].filter(Boolean)
    : [];

  return (
    <div className="min-h-[calc(100dvh-72px)] bg-cream pt-8 pb-16 md:pt-12 md:pb-20">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {isPublicView && (
          <div className="mb-5">
            <Link to={isPartnerReturn ? "/dashboard" : "/reels"} className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-navy/75 hover:text-brand-deep transition">
              <LuArrowLeft className="w-4 h-4" />
              <span>{isPartnerReturn ? "Back to Dashboard" : "Back to Food Reels"}</span>
            </Link>
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="h-9 w-9 rounded-full border-4 border-brand/30 border-t-brand animate-spin" />
            <p className="text-sm font-semibold text-muted-text">
              {isPublicView ? "Loading restaurant profile..." : "Loading your profile..."}
            </p>
          </div>
        )}

        {!isLoading && isUnauthorized && (
          <StatusCard
            icon={isPublicView ? LuStore : LuUser}
            title={isPublicView ? "Sign in to view partner profile" : "Sign in to view your profile"}
            message={isPublicView ? "Login with your Food Lover account to view contact details and reels." : "Login as a Food Lover or Food Partner to access your account details."}
            ctaTo="/auth"
            ctaLabel="Login / Register"
          />
        )}

        {!isLoading && !isUnauthorized && error && (
          <StatusCard
            title={isPublicView ? "Profile not found" : "Failed to load profile"}
            message={error?.data?.message || "We couldn't load this profile."}
            ctaTo={isPublicView ? "/reels" : undefined}
            ctaLabel="Explore Reels"
          />
        )}

        {/* PUBLIC PARTNER VIEW */}
        {!isLoading && !isUnauthorized && !error && profile && isPublicView && (
          <>
            <div className="bg-white border border-[var(--color-border)] rounded-2xl p-6 sm:p-8 shadow-sm mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-start sm:items-center gap-4 sm:gap-5">
                <Avatar src={profile.profileImage} alt={profile.name} fallback={initial} />
                <div className="min-w-0 space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cream text-brand-deep text-[11px] font-bold">
                    <LuStore className="w-3 h-3" /> Food Partner · 0% Commission
                  </span>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-navy truncate">{profile.name}</h1>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-muted-text">
                    {profile.address && <span className="inline-flex items-center gap-1"><LuMapPin className="w-3.5 h-3.5 text-brand-deep shrink-0" />{profile.address}</span>}
                    {profile.contact && <span className="inline-flex items-center gap-1"><LuPhone className="w-3.5 h-3.5 text-brand-deep shrink-0" />{profile.contact}</span>}
                    {profile.email && <span className="inline-flex items-center gap-1"><LuMail className="w-3.5 h-3.5 text-brand-deep shrink-0" />{profile.email}</span>}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-[var(--color-border)]">
                <div className="flex items-center gap-6 px-4 py-2.5 rounded-xl bg-cream-light border border-[var(--color-border)]">
                  {[["Total Reels", videos.length], ["Total Likes", totalLikes]].map(([label, val], i) => (
                    <React.Fragment key={label}>
                      {i > 0 && <div className="h-8 w-px bg-[var(--color-border)]" />}
                      <div className="text-center">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-text">{label}</p>
                        <p className="text-lg font-extrabold text-navy">{val}</p>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {profile.contact && (
                    <a href={`tel:${profile.contact}`} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-xs shadow-sm transition">
                      <LuPhone className="w-3.5 h-3.5" /> Call Now
                    </a>
                  )}
                  {profile.address && (
                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${profile.name} ${profile.address}`)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-cream border border-[var(--color-border)] text-navy font-bold text-xs transition">
                      <LuMapPin className="w-3.5 h-3.5 text-brand-deep" /> Directions
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-5">
              <span className="w-1 h-5 bg-brand rounded-full inline-block" />
              <h2 className="text-lg sm:text-xl font-extrabold text-navy">Dishes &amp; Reels ({videos.length})</h2>
            </div>

            {videos.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[var(--color-border)] p-8 text-center text-sm text-muted-text">
                This partner hasn&apos;t uploaded any food reels yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {videos.map((v) => (
                  <div key={v._id || v.id} className="bg-white rounded-2xl overflow-hidden border border-[var(--color-border)] shadow-sm hover:shadow-md transition flex flex-col">
                    <div className="relative h-52 sm:h-56 bg-black overflow-hidden">
                      <video src={v.video} muted playsInline loop preload="metadata" onMouseEnter={(e) => e.currentTarget.play().catch(() => { })} onMouseLeave={(e) => { e.currentTarget.pause(); e.currentTarget.currentTime = 0; }} className="w-full h-full object-cover" />
                      <div className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white pointer-events-none">
                        <LuPlay className="w-3.5 h-3.5 fill-current ml-0.5" />
                      </div>
                      <div className="absolute bottom-3 left-3 flex items-center gap-3 px-3 py-1 rounded-full bg-black/55 backdrop-blur-md text-white text-xs font-semibold">
                        <span className="inline-flex items-center gap-1"><LuHeart className="w-3.5 h-3.5 text-red-400" />{v.likeCount || 0}</span>
                        <span className="inline-flex items-center gap-1"><LuBookmark className="w-3.5 h-3.5 text-brand" />{v.savesCount || 0}</span>
                      </div>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        {v.name && <h3 className="text-base font-extrabold text-navy line-clamp-1">{v.name}</h3>}
                        <p className="text-xs sm:text-sm text-muted-text line-clamp-2 mt-1">{v.description}</p>
                      </div>
                      <Link to="/reels" className="pt-2 border-t border-[var(--color-border)] text-xs font-bold text-brand-deep hover:underline">
                        Watch in Feed →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* OWN PROFILE VIEW (/profile) */}
        {!isLoading && !isUnauthorized && !error && profile && !isPublicView && (
          <div className="max-w-3xl mx-auto bg-white border border-[var(--color-border)] rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-[var(--color-border)]">
              <div className="flex items-center gap-4 sm:gap-5">
                <Avatar src={isPartner ? profile.profileImage : ""} alt={displayName} fallback={initial} />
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
                  <button type="button" onClick={handleStartEdit} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-xs transition cursor-pointer">
                    <LuPencil className="w-3.5 h-3.5" /> Edit Profile
                  </button>
                )}
                <button type="button" onClick={() => setLogoutModalOpen(true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--color-border)] bg-cream-light hover:bg-cream text-navy font-bold text-xs transition cursor-pointer">
                  <LuLogOut className="w-3.5 h-3.5" /> Logout
                </button>
              </div>
            </div>

            {isEditing && (
              <form onSubmit={handleSaveProfile} className="mt-6 p-4 sm:p-5 rounded-2xl bg-cream-light border border-[var(--color-border)] space-y-4">
                {isPartner && (
                  <div className="flex flex-wrap items-center gap-4">
                    <Avatar src={imagePreview} alt={formValues.name || "Profile"} fallback={initial} size="h-14 w-14 text-lg" />
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-cream border border-[var(--color-border)] text-navy text-xs font-bold cursor-pointer transition">
                      <LuCamera className="w-3.5 h-3.5 text-brand-deep" /> Change Photo
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} className="hidden" />
                    </label>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {editFields.map((field) => (
                    <div key={field.name} className={field.colSpan || ""}>
                      <label htmlFor={`edit-${field.name}`} className="block mb-1 text-xs font-bold text-navy">{field.label}</label>
                      <input
                        id={`edit-${field.name}`}
                        type="text"
                        value={formValues[field.name] ?? ""}
                        onChange={(e) => setFormValues((prev) => ({ ...prev, [field.name]: e.target.value }))}
                        placeholder={field.placeholder}
                        required
                        minLength={field.minLength}
                        maxLength={field.maxLength}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5">
                  <button type="button" disabled={isUpdating} onClick={() => setIsEditing(false)} className="px-4 py-2 rounded-full border border-[var(--color-border)] bg-white hover:bg-cream text-navy font-bold text-xs transition cursor-pointer disabled:opacity-60">
                    Cancel
                  </button>
                  <button type="submit" disabled={isUpdating} className="px-5 py-2 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-xs shadow-xs transition cursor-pointer disabled:opacity-60">
                    {isUpdating ? "Saving..." : "Save"}
                  </button>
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
                <Link
                  key={to}
                  to={to}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs sm:text-sm transition ${primary
                      ? "bg-brand hover:bg-brand-hover text-white"
                      : "bg-white hover:bg-cream border border-[var(--color-border)] text-navy"
                    }`}
                >
                  <Icon className={`w-4 h-4 ${primary ? "" : "text-brand-deep"}`} />
                  <span>{label}</span>
                </Link>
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
