import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  LuArrowRight,
  LuClapperboard,
  LuLayoutDashboard,
  LuMessageCircle,
  LuUser,
} from "react-icons/lu";
import {
  useGetCurrentFoodPartnerQuery,
  useGetFoodPartnerDashboardQuery,
} from "../../store/apiSlice";
import DashboardHeader from "./dashboard/DashboardHeader";
import StatsCards from "./dashboard/StatsCards";
import RecentReels from "./dashboard/RecentReels";

const formatRelativeTime = (dateValue) => {
  if (!dateValue) return "";
  const diffSeconds = Math.floor((Date.now() - new Date(dateValue).getTime()) / 1000);
  if (Number.isNaN(diffSeconds) || diffSeconds < 60) return "Just now";
  const mins = Math.floor(diffSeconds / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateValue).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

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
  const recentComments = (dashboardData?.recentComments || []).slice(0, 5);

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

        {/* C & D. Recent Reels (Left) + Recent Comments & Profile (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
          <RecentReels
            recentReels={dashboardData?.recentReels || []}
            isLoading={isDashboardLoading}
            isError={isDashboardError}
          />

          <aside className="space-y-4">
            {/* Recent Comments */}
            <section className="bg-white border border-[#E8DFCE] p-5 shadow-[0_2px_12px_rgba(38,38,90,0.03)]">
              <div className="mb-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#B35E08]">
                  Engagement
                </p>
                <h2 className="text-base font-bold text-navy flex items-center gap-2 mt-1">
                  <LuMessageCircle className="w-4 h-4 text-[#B35E08]" />
                  <span>Recent Comments</span>
                </h2>
              </div>

              {isDashboardLoading ? (
                <div className="max-h-[320px] overflow-y-auto pr-1.5 divide-y divide-[#E8DFCE]/70 scroll-smooth [scrollbar-width:thin] [scrollbar-color:#E8DFCE_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#E8DFCE] hover:[&::-webkit-scrollbar-thumb]:bg-[#E08A2B]/60">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <div key={idx} className="py-3 space-y-2 animate-pulse">
                      <div className="flex items-center justify-between gap-2">
                        <div className="h-3.5 w-24 rounded bg-[#FBF1DC]" />
                        <div className="h-3 w-12 rounded bg-[#FDF8EE]" />
                      </div>
                      <div className="h-3 w-full rounded bg-[#FDF8EE]" />
                      <div className="h-3 w-20 rounded bg-[#FBF1DC]" />
                    </div>
                  ))}
                </div>
              ) : recentComments.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#E8DFCE] bg-[#FDF8EE] px-4 py-6 text-center">
                  <LuMessageCircle className="w-6 h-6 text-[#E08A2B] mx-auto mb-2" />
                  <p className="text-xs font-bold text-navy">No comments yet</p>
                  <p className="text-[11px] text-muted-text mt-0.5">
                    Comments from food lovers on your reels will appear here.
                  </p>
                </div>
              ) : (
                <div className="max-h-[320px] overflow-y-auto pr-1.5 divide-y divide-[#E8DFCE]/70 scroll-smooth [scrollbar-width:thin] [scrollbar-color:#E8DFCE_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#E8DFCE] hover:[&::-webkit-scrollbar-thumb]:bg-[#E08A2B]/60">
                  {recentComments.map((item) => {
                    const authorName = item.user?.fullName || "Food Lover";
                    const authorInitial = authorName.charAt(0).toUpperCase();
                    const reelName = item.food?.name || "Food Reel";

                    return (
                      <div key={item._id} className="py-3 first:pt-0 last:pb-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="h-6 w-6 rounded-full bg-[#FBF1DC] border border-[#E8DFCE] text-[#B35E08] text-[10px] font-extrabold flex items-center justify-center shrink-0">
                              {authorInitial}
                            </span>
                            <p className="text-xs font-bold text-navy truncate">
                              {authorName}
                            </p>
                          </div>
                          <span className="text-[11px] font-medium text-muted-text shrink-0">
                            {formatRelativeTime(item.createdAt)}
                          </span>
                        </div>

                        <p className="mt-1.5 text-xs text-navy/85 leading-relaxed line-clamp-2">
                          {item.text}
                        </p>

                        <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#B35E08] max-w-full">
                          <LuClapperboard className="w-3 h-3 shrink-0" />
                          <span className="truncate">{reelName}</span>
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Your Profile */}
            <section className="bg-white border border-[#E8DFCE] p-5 shadow-[0_2px_12px_rgba(38,38,90,0.03)]">

              <div className="mb-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#B35E08]">
                  Account
                </p>
                <h2 className="text-base font-bold text-navy flex items-center gap-2 mt-1">
                  <LuUser className="w-4 h-4 text-[#B35E08]" />
                  Your Profile
                </h2>
              </div>

              <Link
                to="/profile"
                className="group flex items-center gap-3 p-3 rounded-tl-xl rounded-br-xl bg-[#FDF8EE] border border-[#E8DFCE] hover:border-[#E08A2B]/50 hover:bg-[#FBF1DC] transition-colors"
              >
                <div className="h-12 w-12 rounded-full border-2 border-[#E08A2B] bg-[#FBF1DC] text-[#B35E08] flex items-center justify-center font-bold text-base shrink-0 overflow-hidden">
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

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-navy truncate">
                    {partnerName}
                  </p>
                  <p className="text-xs text-[#B35E08]">
                    Food Partner
                  </p>
                </div>

                <LuArrowRight className="w-5 h-5 text-navy/60 group-hover:text-[#E08A2B] group-hover:translate-x-1 transition-all shrink-0" />
              </Link>

            </section>
          </aside>

        </div>
      </div>
    </div>
  );
};

export default PartnerDashboard;
