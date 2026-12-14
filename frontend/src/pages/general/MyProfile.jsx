import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "sonner";
import {
  LuUser,
  LuStore,
  LuMail,
  LuPhone,
  LuMapPin,
  LuCalendar,
  LuBookmark,
  LuClapperboard,
  LuPlay,
  LuLogOut,
  LuPencil,
  LuCamera,
} from "react-icons/lu";
import {
  useGetCurrentUserQuery,
  useUpdateCurrentUserMutation,
  useGetCurrentFoodPartnerQuery,
  useUpdateCurrentFoodPartnerMutation,
  useUserLogoutMutation,
  usePartnerLogoutMutation,
} from "../../store/apiSlice";
import { clearAuth, setAuth } from "../../store/authSlice";
import LogoutConfirmModal from "../../components/LogoutConfirmModal";

const MyProfile = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);

  const isUser = role === "user";
  const isPartner = role === "partner";

  const {
    data: userProfile,
    isLoading: isUserLoading,
    error: userError,
  } = useGetCurrentUserQuery(undefined, { skip: !isUser });

  const {
    data: partnerProfile,
    isLoading: isPartnerLoading,
    error: partnerError,
  } = useGetCurrentFoodPartnerQuery(undefined, { skip: !isPartner });

  const [userLogout, { isLoading: isUserLoggingOut }] = useUserLogoutMutation();
  const [partnerLogout, { isLoading: isPartnerLoggingOut }] =
    usePartnerLogoutMutation();
  const isLoggingOut = isUserLoggingOut || isPartnerLoggingOut;
  const [updateCurrentUser, { isLoading: isUpdatingUser }] =
    useUpdateCurrentUserMutation();
  const [updateCurrentFoodPartner, { isLoading: isUpdatingPartner }] =
    useUpdateCurrentFoodPartnerMutation();
  const isUpdatingProfile = isUpdatingUser || isUpdatingPartner;

  const [isEditing, setIsEditing] = useState(false);
  const [fullNameInput, setFullNameInput] = useState("");
  const [partnerForm, setPartnerForm] = useState({
    name: "",
    contact: "",
    address: "",
  });
  const [partnerImagePreview, setPartnerImagePreview] = useState("");
  const [partnerImageFile, setPartnerImageFile] = useState(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const isLoading = isUserLoading || isPartnerLoading;
  const activeError = isUser ? userError : isPartner ? partnerError : null;
  const profile = isUser ? userProfile : isPartner ? partnerProfile : null;
  const isUnauthorized = !role || activeError?.status === 401;

  const displayName = isUser ? profile?.fullName : profile?.name;
  const initial = displayName?.charAt(0)?.toUpperCase() || "R";

  const handleStartEdit = () => {
    if (isPartner) {
      setPartnerForm({
        name: profile?.name || "",
        contact: profile?.contact || "",
        address: profile?.address || "",
      });
      setPartnerImagePreview(profile?.profileImage || "");
      setPartnerImageFile(null);
    } else {
      setFullNameInput(profile?.fullName || "");
    }
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setFullNameInput("");
    setPartnerImageFile(null);
  };

  const handlePartnerImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (JPG, PNG, or WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be 5 MB or less.");
      return;
    }
    setPartnerImageFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPartnerImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (isUpdatingProfile) return;

    if (isPartner) {
      const trimmedName = partnerForm.name.trim();
      const trimmedContact = partnerForm.contact.trim();
      const trimmedAddress = partnerForm.address.trim();

      if (trimmedName.length < 2) {
        toast.error("Restaurant name must be at least 2 characters.");
        return;
      }
      if (trimmedContact.length < 5) {
        toast.error("Please enter a valid contact number.");
        return;
      }
      if (trimmedAddress.length < 3) {
        toast.error("Please enter a valid address.");
        return;
      }

      try {
        const formData = new FormData();
        formData.append("name", trimmedName);
        formData.append("contact", trimmedContact);
        formData.append("address", trimmedAddress);
        if (partnerImageFile) {
          formData.append("profileImage", partnerImageFile);
        }

        const response = await updateCurrentFoodPartner(formData).unwrap();
        if (response?.foodPartner) {
          dispatch(setAuth({ role: "partner", user: response.foodPartner }));
        }
        toast.success(response?.message || "Profile updated successfully");
        setPartnerImageFile(null);
        setIsEditing(false);
      } catch (err) {
        toast.error(err?.data?.message || "Failed to update profile.");
      }
      return;
    }

    const trimmedName = fullNameInput.trim();
    if (trimmedName.length < 2) {
      toast.error("Full name must be at least 2 characters.");
      return;
    }

    try {
      const response = await updateCurrentUser({ fullName: trimmedName }).unwrap();
      if (response?.user) {
        dispatch(setAuth({ role: "user", user: response.user }));
      }
      toast.success(response?.message || "Profile updated successfully");
      setIsEditing(false);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update profile.");
    }
  };

  const handleLogout = async () => {
    try {
      if (isPartner) {
        await partnerLogout().unwrap();
      } else {
        await userLogout().unwrap();
      }
    } catch {
      // ignore if cookie already expired
    } finally {
      dispatch(clearAuth());
      toast.success("Logged out successfully");
      setLogoutModalOpen(false);
      navigate("/");
    }
  };

  return (
    <div className="min-h-[calc(100dvh-72px)] bg-cream pt-8 pb-16 md:pt-12 md:pb-20">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="h-9 w-9 rounded-full border-4 border-brand/30 border-t-brand animate-spin" />
            <p className="text-sm font-semibold text-muted-text">
              Loading your profile...
            </p>
          </div>
        )}

        {/* Not Signed In */}
        {!isLoading && isUnauthorized && (
          <div className="max-w-md mx-auto bg-white rounded-2xl border border-[var(--color-border)] p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cream text-brand-deep mb-4">
              <LuUser className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-extrabold text-navy">
              Sign in to view your profile
            </h2>
            <p className="mt-1.5 text-sm text-muted-text">
              Login as a Food Lover or Food Partner to access your account details.
            </p>
            <Link
              to="/auth"
              className="mt-5 inline-block px-6 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-sm transition"
            >
              Login / Register
            </Link>
          </div>
        )}

        {/* Generic Error */}
        {!isLoading && !isUnauthorized && activeError && (
          <div className="max-w-md mx-auto bg-white rounded-2xl border border-red-200 p-6 text-center text-sm text-red-700 font-medium">
            {activeError?.data?.message || "Failed to load profile."}
          </div>
        )}

        {/* Authenticated Profile Card */}
        {!isLoading && !isUnauthorized && !activeError && profile && (
          <div className="max-w-3xl mx-auto bg-white border border-[var(--color-border)] rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-[var(--color-border)]">
              <div className="flex items-center gap-4 sm:gap-5">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-[3px] border-brand bg-cream flex items-center justify-center text-2xl sm:text-3xl font-extrabold text-brand-deep shrink-0 overflow-hidden">
                  {isPartner && profile.profileImage ? (
                    <img
                      src={profile.profileImage}
                      alt={displayName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    initial
                  )}
                </div>

                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cream text-brand-deep text-[11px] font-bold mb-1.5">
                    {isPartner ? (
                      <>
                        <LuStore className="w-3 h-3" />
                        <span>Food Partner</span>
                      </>
                    ) : (
                      <>
                        <LuUser className="w-3 h-3" />
                        <span>Food Lover</span>
                      </>
                    )}
                  </span>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-navy truncate">
                    {displayName}
                  </h1>
                  <p className="text-xs sm:text-sm text-muted-text truncate">
                    {profile.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
                {(isUser || isPartner) && !isEditing && (
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-xs transition cursor-pointer"
                  >
                    <LuPencil className="w-3.5 h-3.5" />
                    <span>Edit Profile</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setLogoutModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--color-border)] bg-cream-light hover:bg-cream text-navy font-bold text-xs transition cursor-pointer"
                >
                  <LuLogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            </div>

            {(isUser || isPartner) && isEditing && (
              <form
                onSubmit={handleSaveProfile}
                className="mt-6 p-4 sm:p-5 rounded-2xl bg-cream-light border border-[var(--color-border)] space-y-4"
              >
                {isUser ? (
                  <div>
                    <label
                      htmlFor="edit-full-name"
                      className="block mb-1.5 text-xs font-bold text-navy"
                    >
                      Full Name
                    </label>
                    <input
                      id="edit-full-name"
                      type="text"
                      value={fullNameInput}
                      onChange={(e) => setFullNameInput(e.target.value)}
                      placeholder="Enter your full name"
                      required
                      minLength={2}
                      maxLength={80}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                    />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="h-14 w-14 rounded-full border-2 border-brand bg-cream flex items-center justify-center overflow-hidden shrink-0">
                        {partnerImagePreview ? (
                          <img
                            src={partnerImagePreview}
                            alt={partnerForm.name || "Restaurant"}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-lg font-extrabold text-brand-deep">
                            {initial}
                          </span>
                        )}
                      </div>
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-cream border border-[var(--color-border)] text-navy text-xs font-bold cursor-pointer transition">
                        <LuCamera className="w-3.5 h-3.5 text-brand-deep" />
                        <span>Change Photo</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handlePartnerImageChange}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block mb-1 text-xs font-bold text-navy">
                          Restaurant Name
                        </label>
                        <input
                          type="text"
                          value={partnerForm.name}
                          onChange={(e) =>
                            setPartnerForm((prev) => ({ ...prev, name: e.target.value }))
                          }
                          required
                          minLength={2}
                          maxLength={80}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                        />
                      </div>

                      <div>
                        <label className="block mb-1 text-xs font-bold text-navy">
                          Contact Number
                        </label>
                        <input
                          type="text"
                          value={partnerForm.contact}
                          onChange={(e) =>
                            setPartnerForm((prev) => ({ ...prev, contact: e.target.value }))
                          }
                          required
                          minLength={5}
                          maxLength={20}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block mb-1 text-xs font-bold text-navy">
                          Restaurant Address
                        </label>
                        <input
                          type="text"
                          value={partnerForm.address}
                          onChange={(e) =>
                            setPartnerForm((prev) => ({ ...prev, address: e.target.value }))
                          }
                          required
                          minLength={3}
                          maxLength={200}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={isUpdatingProfile}
                    onClick={handleCancelEdit}
                    className="px-4 py-2 rounded-full border border-[var(--color-border)] bg-white hover:bg-cream text-navy font-bold text-xs transition cursor-pointer disabled:opacity-60"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdatingProfile}
                    className="px-5 py-2 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-xs shadow-xs transition cursor-pointer disabled:opacity-60"
                  >
                    {isUpdatingProfile ? "Saving..." : "Save"}
                  </button>
                </div>
              </form>
            )}

            {/* Profile Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6">
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-cream-light border border-[var(--color-border)]">
                <LuMail className="w-4 h-4 text-brand-deep mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-text">
                    Email
                  </p>
                  <p className="text-sm font-semibold text-navy break-all mt-0.5">
                    {profile.email}
                  </p>
                </div>
              </div>

              {isUser && profile.createdAt && (
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-cream-light border border-[var(--color-border)]">
                  <LuCalendar className="w-4 h-4 text-brand-deep mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-text">
                      Member Since
                    </p>
                    <p className="text-sm font-semibold text-navy mt-0.5">
                      {new Date(profile.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              )}

              {isPartner && profile.contact && (
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-cream-light border border-[var(--color-border)]">
                  <LuPhone className="w-4 h-4 text-brand-deep mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-text">
                      Contact Number
                    </p>
                    <p className="text-sm font-semibold text-navy mt-0.5">
                      {profile.contact}
                    </p>
                  </div>
                </div>
              )}

              {isPartner && profile.address && (
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-cream-light border border-[var(--color-border)] sm:col-span-2">
                  <LuMapPin className="w-4 h-4 text-brand-deep mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-text">
                      Restaurant Address
                    </p>
                    <p className="text-sm font-semibold text-navy mt-0.5">
                      {profile.address}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Role Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--color-border)]">
              {isUser ? (
                <>
                  <Link
                    to="/saved"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm transition"
                  >
                    <LuBookmark className="w-4 h-4" />
                    <span>View My Collections</span>
                  </Link>
                  <Link
                    to="/reels"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-cream border border-[var(--color-border)] text-navy font-bold text-xs sm:text-sm transition"
                  >
                    <LuPlay className="w-4 h-4 text-brand-deep" />
                    <span>Explore Reels</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/create-food"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm transition"
                  >
                    <LuClapperboard className="w-4 h-4" />
                    <span>Create Food Reel</span>
                  </Link>
                  <Link
                    to="/my-reels"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-cream border border-[var(--color-border)] text-navy font-bold text-xs sm:text-sm transition"
                  >
                    <LuClapperboard className="w-4 h-4 text-brand-deep" />
                    <span>Manage My Reels</span>
                  </Link>
                  <Link
                    to="/reels"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-cream border border-[var(--color-border)] text-navy font-bold text-xs sm:text-sm transition"
                  >
                    <LuPlay className="w-4 h-4 text-brand-deep" />
                    <span>Explore Reels</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        isLoading={isLoggingOut}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleLogout}
      />
    </div>
  );
};

export default MyProfile;
