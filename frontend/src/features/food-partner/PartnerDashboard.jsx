import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  LuArrowRight,
  LuClapperboard,
  LuLayoutDashboard,
  LuPlus,
  LuUser,
  LuZap,
} from "react-icons/lu";
import {
  useGetCurrentFoodPartnerQuery,
  useGetFoodPartnerDashboardQuery,
} from "../../store/apiSlice";
import DashboardHeader from "./dashboard/DashboardHeader";
import StatsCards from "./dashboard/StatsCards";
import RecentReels from "./dashboard/RecentReels";

const PartnerDashboard = () => {
  const { role, user } = useSelector((state) => state.auth);
  const isPartner = role === "partner";

  const {
    data: dashboardData,
    isLoading: isDashboardLoading,
    isError: isDashboardError,
    error: dashboardError,
    refetch,
  } = useGetFoodPartnerDashboardQuery(undefined, {
    skip: !isPartner,
  });

  const { data: partnerProfile } = useGetCurrentFoodPartnerQuery(undefined, {
    skip: !isPartner,
  });

  const partnerName =
    partnerProfile?.name || user?.name || user?.fullName || "Food Partner";
  const partnerInitial = partnerName.charAt(0).toUpperCase() || "P";
  const partnerAvatar = partnerProfile?.profileImage || user?.profileImage || "";

  if (!isPartner) {
    return (
      <div className="min-h-[calc(100dvh-72px)] bg-[#FDF8EE] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#E8DFCE] p-8 text-center shadow-sm">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#FBF1DC] text-[#B35E08] flex items-center justify-center">
            <LuLayoutDashboard className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-navy mb-2">
            Food Partner Access Only
          </h1>
          <p className="text-sm text-muted-text mb-6">
            Sign in with your Food Partner account to access your dashboard.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/food-partner/login"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#E08A2B] hover:bg-brand-hover text-white font-bold text-sm transition"
            >
              Partner Login
            </Link>
            <Link
              to="/reels"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#FDF8EE] hover:bg-[#FBF1DC] border border-[#E8DFCE] text-navy font-bold text-sm transition"
            >
              Back to Reels
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100dvh-72px)] bg-gradient-to-b from-[#FDF8EE] via-[#FBF1DC]/45 to-[#FDF8EE] py-6 sm:py-8 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* A. Welcome Header */}
        <DashboardHeader partnerName={partnerName} />

        {/* Dashboard Error Banner */}
        {isDashboardError && (
          <div className="bg-white border border-red-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-semibold text-red-700">
              {dashboardError?.data?.message ||
                "Failed to load dashboard statistics."}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="self-start sm:self-auto px-4 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* B. 7 Statistics Cards */}
        <StatsCards
          stats={dashboardData?.stats}
          isLoading={isDashboardLoading}
        />

        {/* C & D. Recent Reels (Left) + Quick Actions & Profile (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
          <RecentReels
            recentReels={dashboardData?.recentReels || []}
            isLoading={isDashboardLoading}
            isError={isDashboardError}
          />

          <aside className="space-y-5">
            {/* Quick Actions */}
            <div className="bg-white rounded-2xl border border-[#E8DFCE] p-5 shadow-[0_4px_20px_rgba(38,38,90,0.04)] transition hover:border-[#E08A2B]/35">
              <div className="mb-4">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#B35E08]">
                  Shortcuts
                </p>
                <h2 className="text-base font-extrabold text-navy flex items-center gap-2 mt-0.5">
                  <LuZap className="w-4 h-4 text-[#E08A2B]" />
                  <span>Quick Actions</span>
                </h2>
              </div>

              <div className="space-y-2.5">
                <Link
                  to="/create-food"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#E08A2B] hover:bg-brand-hover text-white font-bold text-sm shadow-sm hover:shadow hover:-translate-y-0.5 transition-all"
                >
                  <LuPlus className="w-4 h-4" />
                  <span>Create a New Reel</span>
                </Link>

                <Link
                  to="/my-reels"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#FDF8EE] hover:bg-[#FBF1DC] border border-[#E8DFCE] text-navy font-bold text-sm transition hover:-translate-y-0.5"
                >
                  <LuClapperboard className="w-4 h-4 text-navy/80" />
                  <span>Manage All Reels</span>
                </Link>
              </div>
            </div>

            {/* Your Profile */}
            <div className="bg-white rounded-2xl border border-[#E8DFCE] p-5 shadow-[0_4px_20px_rgba(38,38,90,0.04)] transition hover:border-[#E08A2B]/35">
              <div className="mb-4">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#B35E08]">
                  Account
                </p>
                <h2 className="text-base font-extrabold text-navy flex items-center gap-2 mt-0.5">
                  <LuUser className="w-4 h-4 text-navy" />
                  <span>Your Profile</span>
                </h2>
              </div>

              <div className="flex items-center gap-3.5 mb-4 p-3 rounded-xl bg-[#FDF8EE]/80 border border-[#E8DFCE]/70">
                <div className="h-12 w-12 rounded-full border-2 border-[#E08A2B] bg-[#FBF1DC] text-[#B35E08] flex items-center justify-center font-extrabold text-base shrink-0 overflow-hidden shadow-2xs">
                  {partnerAvatar ? (
                    <img
                      src={partnerAvatar}
                      alt={partnerName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    partnerInitial
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-navy truncate">
                    {partnerName}
                  </p>
                  <p className="text-xs font-semibold text-[#B35E08]">
                    Food Partner
                  </p>
                </div>
              </div>

              <Link
                to="/profile"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-[#FDF8EE] border border-[#E8DFCE] text-navy font-bold text-xs sm:text-sm transition hover:-translate-y-0.5"
              >
                <span>View Profile</span>
                <LuArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default PartnerDashboard;
