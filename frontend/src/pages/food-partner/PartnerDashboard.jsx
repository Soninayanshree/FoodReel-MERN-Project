import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import {
  LuBookmark,
  LuCamera,
  LuCheck,
  LuClapperboard,
  LuExternalLink,
  LuFileText,
  LuHeart,
  LuLayoutDashboard,
  LuLogOut,
  LuMail,
  LuMapPin,
  LuMenu,
  LuMessageCircle,
  LuPhone,
  LuPlus,
  LuSparkles,
  LuStore,
  LuUser,
  LuVideo,
  LuX,
} from "react-icons/lu";
import {
  apiSlice,
  useGetCurrentFoodPartnerQuery,
  useUpdateCurrentFoodPartnerMutation,
  usePartnerLogoutMutation,
} from "../../store/apiSlice";
import { clearAuth, setAuth } from "../../store/authSlice";
import { BRAND } from "../../config/brand";
import LogoutConfirmModal from "../../components/LogoutConfirmModal";
import CreateFood from "./CreateFood";
import MyReels from "./MyReels";

const SIDEBAR_ITEMS = [
  { id: "overview", label: "Overview", icon: LuLayoutDashboard },
  { id: "my-reels", label: "My Reels", icon: LuClapperboard },
  { id: "create", label: "Create Reel", icon: LuPlus },
  { id: "profile", label: "My Profile", icon: LuUser },
];

const STAT_CARDS = [
  {
    key: "totalReels",
    label: "Total Reels",
    value: "--",
    icon: LuClapperboard,
    accent: "bg-cream text-navy border-[var(--color-border)]",
  },
  {
    key: "published",
    label: "Published",
    value: "--",
    icon: LuCheck,
    accent: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    key: "drafts",
    label: "Drafts",
    value: "--",
    icon: LuFileText,
    accent: "bg-cream-light text-navy border-[var(--color-border)]",
  },
  {
    key: "featured",
    label: "Featured",
    value: "--",
    icon: LuSparkles,
    accent: "bg-brand/10 text-brand-deep border-brand/25",
  },
  {
    key: "totalLikes",
    label: "Total Likes",
    value: "--",
    icon: LuHeart,
    accent: "bg-rose-50 text-rose-600 border-rose-200",
  },
  {
    key: "saves",
    label: "Saves",
    value: "--",
    icon: LuBookmark,
    accent: "bg-amber-50 text-brand-deep border-amber-200",
  },
  {
    key: "comments",
    label: "Comments",
    value: "--",
    icon: LuMessageCircle,
    accent: "bg-cream text-navy border-[var(--color-border)]",
  },
];

const PartnerDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { role, user } = useSelector((state) => state.auth);
  const isPartner = role === "partner";

  const [activeTab, setActiveTab] = useState("overview");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const { data: partnerProfile } = useGetCurrentFoodPartnerQuery(undefined, {
    skip: !isPartner,
  });
  const [updateCurrentFoodPartner, { isLoading: isUpdatingProfile }] =
    useUpdateCurrentFoodPartnerMutation();
  const [partnerLogout, { isLoading: isLoggingOut }] = usePartnerLogoutMutation();

  const partnerId = partnerProfile?._id || user?._id || user?.id || "";
  const partnerName =
    partnerProfile?.name || user?.name || user?.fullName || "Food Partner";
  const partnerInitial = partnerName.charAt(0).toUpperCase() || "P";

  // My Profile edit form state
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    contact: "",
    address: "",
  });
  const [profileImagePreview, setProfileImagePreview] = useState("");
  const [profileImageFile, setProfileImageFile] = useState(null);

  useEffect(() => {
    const source = partnerProfile || user;
    if (source) {
      setProfileForm({
        name: source.name || "",
        email: source.email || "",
        contact: source.contact || "",
        address: source.address || "",
      });
      if (source.profileImage) {
        setProfileImagePreview(source.profileImage);
      }
    }
  }, [partnerProfile, user]);

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setMobileDrawerOpen(false);
  };

  const handleViewPublicProfile = () => {
    if (!partnerId) {
      toast.error("Partner profile ID is still loading. Please try again.");
      return;
    }
    setMobileDrawerOpen(false);
    navigate(`/food-partner/${partnerId}`, { state: { from: "dashboard" } });
  };

  const handleLogout = async () => {
    try {
      await partnerLogout().unwrap();
    } catch {
      // ignore if cookie already expired
    } finally {
      dispatch(clearAuth());
      dispatch(apiSlice.util.resetApiState());
      toast.success("Logged out successfully");
      setLogoutModalOpen(false);
      navigate("/auth");
    }
  };

  const handleProfileImageChange = (e) => {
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
    setProfileImageFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProfileImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (isUpdatingProfile) return;

    const trimmedName = profileForm.name.trim();
    const trimmedContact = profileForm.contact.trim();
    const trimmedAddress = profileForm.address.trim();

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
      if (profileImageFile) {
        formData.append("profileImage", profileImageFile);
      }

      const response = await updateCurrentFoodPartner(formData).unwrap();
      if (response?.foodPartner) {
        dispatch(setAuth({ role: "partner", user: response.foodPartner }));
      }
      setProfileImageFile(null);
      toast.success(response?.message || "Food partner profile updated successfully");
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update profile.");
    }
  };

  if (!isPartner) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[var(--color-border)] p-8 text-center shadow-sm">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-cream-light text-brand-deep flex items-center justify-center">
            <LuLayoutDashboard className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-navy mb-2">
            Food Partner Access Only
          </h1>
          <p className="text-sm text-muted-text mb-6">
            Sign in with your Food Partner account to access the partner studio dashboard.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/food-partner/login"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-sm transition"
            >
              Partner Login
            </Link>
            <Link
              to="/reels"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-cream-light hover:bg-cream border border-[var(--color-border)] text-navy font-bold text-sm transition"
            >
              Back to Reels
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-navy text-white">
      {/* Top Brand + Nav */}
      <div>
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-brand text-white flex items-center justify-center font-extrabold text-base shrink-0 shadow-xs overflow-hidden">
              {partnerProfile?.profileImage ? (
                <img
                  src={partnerProfile.profileImage}
                  alt={partnerName}
                  className="h-full w-full object-cover"
                />
              ) : (
                partnerInitial
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-extrabold tracking-tight text-white truncate">
                {BRAND.name}
              </p>
              <p className="text-[11px] font-semibold text-brand truncate">
                Partner Studio
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <LuX className="w-5 h-5" />
          </button>
        </div>

        <nav
          aria-label="Food Partner Dashboard navigation"
          className="px-3 py-5 space-y-1.5"
        >
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition cursor-pointer ${
                  isActive
                    ? "bg-brand text-white shadow-sm"
                    : "text-cream/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Actions */}
      <div className="px-3 py-4 border-t border-white/10 space-y-1.5">
        <button
          type="button"
          onClick={handleViewPublicProfile}
          className="w-full flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-cream/90 hover:bg-white/10 hover:text-white transition cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <LuStore className="w-4 h-4 text-brand shrink-0" />
            <span>View Public Profile</span>
          </span>
          <LuExternalLink className="w-3.5 h-3.5 text-white/60 shrink-0" />
        </button>

        <button
          type="button"
          disabled={isLoggingOut}
          onClick={() => setLogoutModalOpen(true)}
          className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-rose-200 hover:bg-rose-500/15 hover:text-white transition cursor-pointer disabled:opacity-60"
        >
          <LuLogOut className="w-4 h-4 shrink-0" />
          <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream flex flex-col lg:flex-row">
      {/* Desktop Fixed-Width Sidebar */}
      <aside className="hidden lg:block w-[250px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-40 bg-navy text-white px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open dashboard menu"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-white cursor-pointer"
          >
            <LuMenu className="w-5 h-5" />
          </button>
          <div>
            <p className="text-sm font-extrabold leading-tight">{BRAND.name}</p>
            <p className="text-[11px] font-semibold text-brand">Partner Studio</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleSelectTab("profile")}
          className="h-9 w-9 rounded-full bg-brand text-white font-extrabold text-sm flex items-center justify-center cursor-pointer"
          aria-label="Open My Profile"
        >
          {partnerInitial}
        </button>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative z-10 w-[250px] max-w-[80vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Dashboard Content Area */}
      <main className="flex-1 min-w-0 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* 1. OVERVIEW */}
          {activeTab === "overview" && (
            <section aria-label="Overview" className="space-y-8">
              <div className="bg-white rounded-2xl border border-[var(--color-border)] p-6 sm:p-7 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-brand-deep mb-1">
                    <LuLayoutDashboard className="w-3.5 h-3.5" />
                    Overview
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-navy tracking-tight">
                    Welcome back, {partnerName}!
                  </h1>
                  <p className="mt-1 text-sm text-muted-text">
                    Here&apos;s an overview of your food reels and performance.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSelectTab("create")}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm shadow-xs transition cursor-pointer"
                  >
                    <LuPlus className="w-4 h-4" />
                    Create Reel
                  </button>
                  <button
                    type="button"
                    onClick={handleViewPublicProfile}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-cream-light hover:bg-cream border border-[var(--color-border)] text-navy font-bold text-xs sm:text-sm transition cursor-pointer"
                  >
                    <span>Public Profile</span>
                    <LuExternalLink className="w-3.5 h-3.5 text-brand-deep" />
                  </button>
                </div>
              </div>

              {/* Statistics Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
                {STAT_CARDS.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.key}
                      className="bg-white rounded-2xl border border-[var(--color-border)] p-4 sm:p-5 shadow-xs flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-muted-text">
                          {card.label}
                        </span>
                        <span
                          className={`h-8 w-8 rounded-xl border flex items-center justify-center shrink-0 ${card.accent}`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                      </div>
                      <p className="text-2xl font-extrabold text-navy tracking-tight">
                        {card.value}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Recent Reels Preview */}
              <div className="bg-white rounded-2xl border border-[var(--color-border)] p-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-[var(--color-border)]">
                  <div>
                    <h2 className="text-lg font-extrabold text-navy">
                      Recent Reels
                    </h2>
                    <p className="text-xs sm:text-sm text-muted-text">
                      Quick snapshot of your latest uploaded dish reels.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectTab("my-reels")}
                    className="self-start sm:self-auto px-4 py-2 rounded-full bg-cream-light hover:bg-cream border border-[var(--color-border)] text-xs font-bold text-navy transition cursor-pointer"
                  >
                    Manage My Reels →
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3].map((slot) => (
                    <div
                      key={slot}
                      className="rounded-xl border border-dashed border-[var(--color-border)] bg-cream-light/50 p-4 flex items-center gap-4"
                    >
                      <div className="h-16 w-12 rounded-lg bg-cream border border-[var(--color-border)] flex items-center justify-center shrink-0 text-brand-deep">
                        <LuVideo className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <p className="text-sm font-bold text-navy truncate">
                            Recent Reel #{slot}
                          </p>
                          <span className="px-2 py-0.5 rounded-full bg-cream border border-[var(--color-border)] text-[10px] font-bold uppercase text-muted-text">
                            Status
                          </span>
                        </div>
                        <p className="text-xs text-muted-text truncate">
                          Reel preview will appear here.
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 2. MY REELS */}
          {activeTab === "my-reels" && (
            <section aria-label="My Reels">
              <MyReels
                embedded
                onCreateClick={() => handleSelectTab("create")}
              />
            </section>
          )}

          {/* 3. CREATE REEL */}
          {activeTab === "create" && (
            <section aria-label="Create Reel">
              <CreateFood
                embedded
                onSuccess={() => handleSelectTab("my-reels")}
              />
            </section>
          )}

          {/* 4. MY PROFILE (Edit Restaurant Details & Profile Image) */}
          {activeTab === "profile" && (
            <section aria-label="My Profile" className="max-w-3xl">
              <div className="bg-white rounded-2xl border border-[var(--color-border)] p-6 sm:p-8 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-[var(--color-border)]">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-brand-deep mb-1">
                      Restaurant Settings
                    </p>
                    <h2 className="text-2xl font-extrabold text-navy">
                      My Profile
                    </h2>
                    <p className="text-xs sm:text-sm text-muted-text mt-0.5">
                      Update your restaurant details and profile image.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleViewPublicProfile}
                    className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cream-light hover:bg-cream border border-[var(--color-border)] text-navy text-xs font-bold transition cursor-pointer"
                  >
                    <span>View Public Profile</span>
                    <LuExternalLink className="w-3.5 h-3.5 text-brand-deep" />
                  </button>
                </div>

                <form onSubmit={handleProfileSave} className="space-y-6">
                  {/* Profile Image Picker */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                    <div className="relative h-20 w-20 rounded-full border-[3px] border-brand bg-cream flex items-center justify-center overflow-hidden shrink-0">
                      {profileImagePreview ? (
                        <img
                          src={profileImagePreview}
                          alt={partnerName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-2xl font-extrabold text-brand-deep">
                          {partnerInitial}
                        </span>
                      )}
                    </div>

                    <div>
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cream-light hover:bg-cream border border-[var(--color-border)] text-navy text-xs font-bold cursor-pointer transition">
                        <LuCamera className="w-4 h-4 text-brand-deep" />
                        <span>Change Profile Image</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleProfileImageChange}
                          className="hidden"
                        />
                      </label>
                      <p className="mt-1.5 text-xs text-muted-text">
                        JPG, PNG, or WebP up to 5 MB.
                      </p>
                    </div>
                  </div>

                  {/* Restaurant Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block mb-1.5 text-xs font-bold text-navy">
                        Restaurant Name
                      </label>
                      <div className="relative">
                        <LuStore className="w-4 h-4 text-muted-text absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={profileForm.name}
                          onChange={(e) =>
                            setProfileForm((prev) => ({ ...prev, name: e.target.value }))
                          }
                          placeholder="Restaurant name"
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[var(--color-border)] text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block mb-1.5 text-xs font-bold text-navy">
                        Email Address
                      </label>
                      <div className="relative">
                        <LuMail className="w-4 h-4 text-muted-text absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="email"
                          value={profileForm.email}
                          readOnly
                          disabled
                          placeholder="Email address"
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-cream-light/60 text-sm text-muted-text cursor-not-allowed outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block mb-1.5 text-xs font-bold text-navy">
                        Contact Number
                      </label>
                      <div className="relative">
                        <LuPhone className="w-4 h-4 text-muted-text absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={profileForm.contact}
                          onChange={(e) =>
                            setProfileForm((prev) => ({ ...prev, contact: e.target.value }))
                          }
                          placeholder="Phone number"
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[var(--color-border)] text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block mb-1.5 text-xs font-bold text-navy">
                        Address / Location
                      </label>
                      <div className="relative">
                        <LuMapPin className="w-4 h-4 text-muted-text absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={profileForm.address}
                          onChange={(e) =>
                            setProfileForm((prev) => ({ ...prev, address: e.target.value }))
                          }
                          placeholder="Restaurant address"
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[var(--color-border)] text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={isUpdatingProfile}
                      className="px-6 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-sm shadow-xs transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isUpdatingProfile ? "Saving..." : "Save Profile Changes"}
                    </button>
                  </div>
                </form>
              </div>
            </section>
          )}
        </div>
      </main>

      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        isLoading={isLoggingOut}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleLogout}
      />
    </div>
  );
};

export default PartnerDashboard;
