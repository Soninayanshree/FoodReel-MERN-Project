import React, { useState } from "react";
import { toast } from "sonner";
import {
  LuCheck,
  LuChevronLeft,
  LuChevronRight,
  LuMail,
  LuMapPin,
  LuPhone,
  LuPower,
  LuStore,
  LuUsers,
  LuX,
} from "react-icons/lu";
import {
  useActivateFoodPartnerMutation,
  useApproveFoodPartnerMutation,
  useDeactivateFoodPartnerMutation,
  useGetAdminFoodPartnersQuery,
  useRejectFoodPartnerMutation,
} from "../../store/apiSlice";
import Button from "../../components/common/Button";

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const APPROVAL_BADGE_STYLES = {
  pending: "bg-amber-50 text-[#B35E08] border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

const AdminFoodPartners = () => {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [busyPartnerId, setBusyPartnerId] = useState(null);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetAdminFoodPartnersQuery({
    page,
    limit: 10,
    status: statusFilter,
  });

  const [approveFoodPartner] = useApproveFoodPartnerMutation();
  const [rejectFoodPartner] = useRejectFoodPartnerMutation();
  const [activateFoodPartner] = useActivateFoodPartnerMutation();
  const [deactivateFoodPartner] = useDeactivateFoodPartnerMutation();

  const partners = data?.foodPartners || [];
  const pagination = data?.pagination || {
    totalItems: 0,
    totalPages: 0,
    currentPage: 1,
    hasNextPage: false,
    hasPrevPage: false,
  };

  const runPartnerAction = async (partnerId, mutationFn, fallbackMessage) => {
    if (!partnerId || busyPartnerId) return;
    setBusyPartnerId(partnerId);
    try {
      const res = await mutationFn(partnerId).unwrap();
      toast.success(res?.message || fallbackMessage);
    } catch (err) {
      toast.error(err?.data?.message || "Action failed. Please try again.");
    } finally {
      setBusyPartnerId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Status Filter */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#B35E08]">
            Management
          </p>
          <div className="mt-1 flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy">
              Food Partners
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FBF1DC] border border-[#E8DFCE] text-xs font-bold text-navy tabular-nums">
              {pagination.totalItems}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-text">
            Review partner applications and manage account activation independently.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                  active
                    ? "bg-navy text-white border-navy"
                    : "bg-white text-navy border-[#E8DFCE] hover:bg-[#FBF1DC]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="bg-white border border-[#E8DFCE] divide-y divide-[#E8DFCE]">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pulse">
              <div className="flex items-center gap-3.5">
                <div className="h-11 w-11 rounded-full bg-[#FBF1DC] shrink-0" />
                <div className="space-y-2">
                  <div className="h-4 w-40 rounded bg-[#FBF1DC]" />
                  <div className="h-3 w-56 rounded bg-[#FDF8EE]" />
                </div>
              </div>
              <div className="h-8 w-44 rounded bg-[#FDF8EE]" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="bg-white border border-red-200 p-6 text-center space-y-3">
          <p className="text-sm font-semibold text-red-700">
            {error?.data?.message || "Failed to load Food Partners."}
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
      ) : partners.length === 0 ? (
        <div className="bg-white border border-[#E8DFCE] p-10 text-center space-y-2">
          <LuStore className="w-7 h-7 text-[#E08A2B] mx-auto" />
          <h2 className="text-base font-extrabold text-navy">
            {statusFilter
              ? `No ${statusFilter} Food Partners found`
              : "No Food Partners found"}
          </h2>
          <p className="text-xs sm:text-sm text-muted-text">
            {statusFilter
              ? "Try switching to another status filter."
              : "Registered Food Partners will appear here."}
          </p>
        </div>
      ) : (
        <>
          <div
            className={`bg-white border border-[#E8DFCE] divide-y divide-[#E8DFCE] transition-opacity ${
              isFetching ? "opacity-70" : "opacity-100"
            }`}
          >
            {partners.map((partner) => {
              const effectiveStatus = partner.status || "approved";
              const isAccountActive = partner.isActive !== false;
              const isBusy = busyPartnerId === partner._id;
              const displayBusinessName = partner.businessName || partner.name;
              const initial = displayBusinessName?.charAt(0)?.toUpperCase() || "P";

              return (
                <div
                  key={partner._id}
                  className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FDF8EE]/60 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="h-11 w-11 rounded-full border border-[#E8DFCE] bg-[#FBF1DC] text-[#B35E08] font-extrabold text-sm flex items-center justify-center shrink-0 overflow-hidden">
                      {partner.profileImage ? (
                        <img
                          src={partner.profileImage}
                          alt={displayBusinessName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        initial
                      )}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2
                          className="text-sm sm:text-base font-extrabold text-navy truncate"
                          title="Business Name"
                        >
                          {displayBusinessName}
                        </h2>
                        {partner.businessName && partner.name && partner.businessName !== partner.name && (
                          <span className="text-xs font-medium text-muted-text">
                            ({partner.name})
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold capitalize border ${
                            APPROVAL_BADGE_STYLES[effectiveStatus] ||
                            APPROVAL_BADGE_STYLES.approved
                          }`}
                        >
                          {effectiveStatus}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                            isAccountActive
                              ? "bg-white text-navy border-[#E8DFCE]"
                              : "bg-red-50 text-red-700 border-red-200"
                          }`}
                        >
                          {isAccountActive ? "Active" : "Deactivated"}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-text">
                        {partner.email && (
                          <span className="inline-flex items-center gap-1 break-all">
                            <LuMail className="w-3.5 h-3.5 text-[#B35E08] shrink-0" />
                            {partner.email}
                          </span>
                        )}
                        {partner.contact && (
                          <span className="inline-flex items-center gap-1">
                            <LuPhone className="w-3.5 h-3.5 text-[#B35E08] shrink-0" />
                            {partner.contact}
                          </span>
                        )}
                        {partner.address && (
                          <span className="inline-flex items-center gap-1">
                            <LuMapPin className="w-3.5 h-3.5 text-[#B35E08] shrink-0" />
                            {partner.address}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <LuUsers className="w-3.5 h-3.5 text-[#B35E08] shrink-0" />
                          {partner.followersCount ?? 0} Followers
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Independent Approval & Activation Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {effectiveStatus !== "approved" && (
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={isBusy}
                        onClick={() =>
                          runPartnerAction(
                            partner._id,
                            approveFoodPartner,
                            "Food partner approved successfully"
                          )
                        }
                        className="px-3 py-1.5 rounded-xl shadow-none"
                      >
                        <LuCheck className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </Button>
                    )}

                    {effectiveStatus !== "rejected" && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isBusy}
                        onClick={() =>
                          runPartnerAction(
                            partner._id,
                            rejectFoodPartner,
                            "Food partner rejected successfully"
                          )
                        }
                        className="px-3 py-1.5 rounded-xl border-red-200 text-red-700 hover:bg-red-50 shadow-none"
                      >
                        <LuX className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant={isAccountActive ? "secondary" : "outline"}
                      size="sm"
                      disabled={isBusy}
                      onClick={() =>
                        runPartnerAction(
                          partner._id,
                          isAccountActive
                            ? deactivateFoodPartner
                            : activateFoodPartner,
                          isAccountActive
                            ? "Food partner deactivated successfully"
                            : "Food partner activated successfully"
                        )
                      }
                      className="px-3 py-1.5 rounded-xl shadow-none"
                    >
                      <LuPower className="w-3.5 h-3.5" />
                      <span>{isAccountActive ? "Deactivate" : "Activate"}</span>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!pagination.hasPrevPage || isFetching}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                className="gap-1 shadow-none"
              >
                <LuChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </Button>

              <span className="text-xs font-bold text-navy tabular-nums px-2">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!pagination.hasNextPage || isFetching}
                onClick={() => setPage((prev) => prev + 1)}
                className="gap-1 shadow-none"
              >
                <span>Next</span>
                <LuChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminFoodPartners;
