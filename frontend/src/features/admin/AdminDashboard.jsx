import React from "react";
import {
  LuCircleCheck,
  LuClock,
  LuClapperboard,
  LuRefreshCw,
  LuStore,
  LuUserCheck,
  LuUserX,
  LuUsers,
  LuCircleX,
} from "react-icons/lu";
import { useGetAdminDashboardQuery } from "../../store/apiSlice";
import Button from "../../components/common/Button";

const MetricRow = ({ label, value, icon: Icon, accentClass = "text-[#B35E08] bg-[#FBF1DC]" }) => (
  <div className="bg-white border border-[#E8DFCE] p-4 flex items-center justify-between gap-3">
    <div className="min-w-0">
      <p className="text-xs font-semibold text-muted-text truncate">{label}</p>
      <p className="mt-1 text-2xl font-extrabold text-navy tabular-nums leading-none">
        {value ?? 0}
      </p>
    </div>
    <span
      className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${accentClass}`}
    >
      <Icon className="w-5 h-5" />
    </span>
  </div>
);

const AdminDashboard = () => {
  const {
    data: stats,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetAdminDashboardQuery();

  const partnerMetrics = [
    {
      label: "Total Food Partners",
      value: stats?.totalFoodPartners,
      icon: LuStore,
      accentClass: "text-[#B35E08] bg-[#FBF1DC]",
    },
    {
      label: "Pending",
      value: stats?.pendingFoodPartners,
      icon: LuClock,
      accentClass: "text-[#B35E08] bg-amber-50",
    },
    {
      label: "Approved",
      value: stats?.approvedFoodPartners,
      icon: LuCircleCheck,
      accentClass: "text-emerald-700 bg-emerald-50",
    },
    {
      label: "Rejected",
      value: stats?.rejectedFoodPartners,
      icon: LuCircleX,
      accentClass: "text-red-700 bg-red-50",
    },
  ];

  const userMetrics = [
    {
      label: "Total Users",
      value: stats?.totalUsers,
      icon: LuUsers,
      accentClass: "text-[#B35E08] bg-[#FBF1DC]",
    },
    {
      label: "Active Users",
      value: stats?.activeUsers,
      icon: LuUserCheck,
      accentClass: "text-emerald-700 bg-emerald-50",
    },
    {
      label: "Deactivated Users",
      value: stats?.deactivatedUsers,
      icon: LuUserX,
      accentClass: "text-red-700 bg-red-50",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#B35E08]">
            Overview
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-navy">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-text">
            Platform summary for Food Partners, Users, and Food Reels.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isFetching}
            onClick={() => refetch()}
            className="shadow-none"
          >
            <LuRefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </Button>
          <Button to="/admin/food-partners" variant="primary" size="sm">
            Food Partners
          </Button>
          <Button to="/admin/users" variant="secondary" size="sm">
            Users
          </Button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="space-y-6">
          {[4, 3, 1].map((count, groupIdx) => (
            <div key={groupIdx} className="space-y-3">
              <div className="h-4 w-36 rounded bg-[#FBF1DC] animate-pulse" />
              <div
                className={`grid gap-4 ${
                  count === 4
                    ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
                    : count === 3
                      ? "grid-cols-1 sm:grid-cols-3"
                      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                }`}
              >
                {Array.from({ length: count }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-[#E8DFCE] p-4 flex items-center justify-between animate-pulse"
                  >
                    <div className="space-y-2">
                      <div className="h-3 w-24 rounded bg-[#FDF8EE]" />
                      <div className="h-6 w-12 rounded bg-[#FBF1DC]" />
                    </div>
                    <div className="h-10 w-10 rounded-full bg-[#FBF1DC]" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="bg-white border border-red-200 p-6 text-center space-y-3">
          <p className="text-sm font-semibold text-red-700">
            {error?.data?.message || "Failed to load Admin dashboard statistics."}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="border-red-200 text-red-700 hover:bg-red-50 shadow-none"
          >
            Retry
          </Button>
        </div>
      ) : !stats ? (
        <div className="bg-white border border-[#E8DFCE] p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-navy">
            No dashboard statistics available right now.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="shadow-none"
          >
            Reload
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Food Partners */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-navy">
                Food Partners
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {partnerMetrics.map((item) => (
                <MetricRow key={item.label} {...item} />
              ))}
            </div>
          </section>

          {/* Users */}
          <section className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-navy">
              Users
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {userMetrics.map((item) => (
                <MetricRow key={item.label} {...item} />
              ))}
            </div>
          </section>

          {/* Food Reels */}
          <section className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-navy">
              Food Reels
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <MetricRow
                label="Total Food Reels"
                value={stats?.totalFoodReels}
                icon={LuClapperboard}
                accentClass="text-[#B35E08] bg-[#FBF1DC]"
              />
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
