import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { LuLayoutDashboard } from "react-icons/lu";
import {
  apiSlice,
  useGetCurrentFoodPartnerQuery,
  usePartnerLogoutMutation,
  useUpdateCurrentFoodPartnerMutation,
} from "../../store/apiSlice";
import { clearAuth, setAuth } from "../../store/authSlice";
import LogoutConfirmModal from "../../components/LogoutConfirmModal";
import CreateFood from "./CreateFood";
import MyReels from "./MyReels";
import PartnerSidebar from "./dashboard/PartnerSidebar";
import DashboardHeader, {
  DesktopTopBar,
  MobileDashboardTopBar,
} from "./dashboard/DashboardHeader";
import StatsCards from "./dashboard/StatsCards";
import RecentReels from "./dashboard/RecentReels";
import PartnerProfileForm from "./dashboard/PartnerProfileForm";

const PartnerDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { role, user } = useSelector((state) => state.auth);
  const isPartner = role === "partner";

  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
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
    partnerProfile?.name || user?.name || user?.fullName || "Business Partner";
  const partnerInitial = partnerName.charAt(0).toUpperCase() || "P";
  const partnerAvatar = partnerProfile?.profileImage || user?.profileImage || "";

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

  const handleFormChange = (field, value) => {
    setProfileForm((prev) => ({ ...prev, [field]: value }));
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
      toast.error("Business name must be at least 2 characters.");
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
      toast.success(response?.message || "Business profile updated successfully");
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update profile.");
    }
  };

  if (!isPartner) {
    return (
      <div className="min-h-screen bg-[#F5F6FA] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-amber-50 text-brand-deep flex items-center justify-center">
            <LuLayoutDashboard className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-navy mb-2">
            Business Partner Access Only
          </h1>
          <p className="text-sm text-slate-500 mb-6">
            Sign in with your Business Partner account to access the partner studio dashboard.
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
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-navy font-bold text-sm transition"
            >
              Back to Reels
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F6FA] flex flex-col lg:flex-row">
      <PartnerSidebar
        activeTab={activeTab}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileDrawerOpen}
        partnerName={partnerName}
        partnerInitial={partnerInitial}
        partnerAvatar={partnerAvatar}
        isLoggingOut={isLoggingOut}
        onSelectTab={handleSelectTab}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onCloseMobile={() => setMobileDrawerOpen(false)}
        onViewPublicProfile={handleViewPublicProfile}
        onLogoutClick={() => setLogoutModalOpen(true)}
      />

      <MobileDashboardTopBar
        partnerName={partnerName}
        partnerInitial={partnerInitial}
        partnerAvatar={partnerAvatar}
        onOpenDrawer={() => setMobileDrawerOpen(true)}
        onOpenProfile={() => handleSelectTab("profile")}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col bg-[#F5F6FA]">
        <DesktopTopBar
          partnerName={partnerName}
          partnerInitial={partnerInitial}
          partnerAvatar={partnerAvatar}
          onOpenProfile={() => handleSelectTab("profile")}
        />

        <main className="flex-1 py-5 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto space-y-4">
            {activeTab === "overview" && (
              <section aria-label="Overview" className="space-y-4">
                <DashboardHeader
                  partnerName={partnerName}
                  onCreateClick={() => handleSelectTab("create")}
                  onViewPublicProfile={handleViewPublicProfile}
                />
                <StatsCards />
                <RecentReels
                  onManageClick={() => handleSelectTab("my-reels")}
                  onCreateClick={() => handleSelectTab("create")}
                />
              </section>
            )}

            {activeTab === "my-reels" && (
              <section aria-label="My Reels">
                <MyReels
                  embedded
                  onCreateClick={() => handleSelectTab("create")}
                />
              </section>
            )}

            {activeTab === "create" && (
              <section aria-label="Create Reel">
                <CreateFood
                  embedded
                  onSuccess={() => handleSelectTab("my-reels")}
                />
              </section>
            )}

            {activeTab === "profile" && (
              <section aria-label="My Profile">
                <PartnerProfileForm
                  partnerName={partnerName}
                  partnerInitial={partnerInitial}
                  profileForm={profileForm}
                  profileImagePreview={profileImagePreview}
                  isUpdatingProfile={isUpdatingProfile}
                  onFormChange={handleFormChange}
                  onImageChange={handleProfileImageChange}
                  onSubmit={handleProfileSave}
                  onViewPublicProfile={handleViewPublicProfile}
                />
              </section>
            )}
          </div>
        </main>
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

export default PartnerDashboard;
