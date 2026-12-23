import React, { useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import {
  LuArrowLeft,
  LuChevronLeft,
  LuChevronRight,
  LuTrash2,
  LuUsers,
} from "react-icons/lu";
import {
  useGetMyFollowersQuery,
  useRemoveFollowerMutation,
} from "../../store/apiSlice";
import Button from "../../components/common/Button";
import { ROLES } from "../../constants/roles.constant";

const formatFollowedDate = (dateValue) => {
  if (!dateValue) return "";
  return new Date(dateValue).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const Followers = () => {
  const { role } = useSelector((state) => state.auth);
  const isPartner = role === ROLES.FOOD_PARTNER;

  const [page, setPage] = useState(1);
  const [confirmingId, setConfirmingId] = useState(null);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetMyFollowersQuery({ page, limit: 10 }, { skip: !isPartner });

  const [removeFollower, { isLoading: isRemoving }] = useRemoveFollowerMutation();

  const followers = data?.followers || [];
  const pagination = data?.pagination || {
    totalItems: 0,
    totalPages: 0,
    currentPage: 1,
    hasNextPage: false,
    hasPrevPage: false,
  };

  const handleConfirmRemove = async (userId) => {
    if (!userId || isRemoving) return;

    try {
      const res = await removeFollower(userId).unwrap();
      toast.success(res?.message || "Follower removed successfully");
      setConfirmingId(null);
      if (followers.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      }
    } catch (err) {
      toast.error(err?.data?.message || "Failed to remove follower.");
    }
  };

  if (!isPartner) {
    return (
      <div className="min-h-[calc(100dvh-72px)] bg-cream flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[var(--color-border)] p-8 text-center shadow-sm">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-cream text-brand-deep flex items-center justify-center">
            <LuUsers className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-navy mb-2">
            Food Partner Access Only
          </h1>
          <p className="text-sm text-muted-text mb-6">
            Sign in with a Food Partner account to view and manage your followers.
          </p>
          <Button to="/auth" variant="primary" size="md" className="px-6">
            Go to Partner Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100dvh-72px)] bg-cream py-6 sm:py-8">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-brand-deep mb-1 flex items-center gap-1.5">
              <LuUsers className="w-3.5 h-3.5" />
              Community
            </p>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-navy">
                My Followers
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-cream-light border border-[var(--color-border)] text-xs font-bold text-navy tabular-nums">
                {pagination.totalItems}{" "}
                {pagination.totalItems === 1 ? "Follower" : "Followers"}
              </span>
            </div>
          </div>

          <Button
            to="/dashboard"
            variant="outline"
            size="sm"
            className="self-start sm:self-auto shadow-none"
          >
            <LuArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </Button>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-[#E8DFCE] divide-y divide-[#E8DFCE]">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="p-4 sm:px-5 flex items-center justify-between gap-4 animate-pulse">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-full bg-[#FBF1DC] shrink-0" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-32 rounded bg-[#FBF1DC]" />
                    <div className="h-3 w-24 rounded bg-[#FDF8EE]" />
                  </div>
                </div>
                <div className="h-8 w-20 rounded-xl bg-[#FDF8EE]" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="bg-white rounded-2xl border border-red-200 p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-red-600">
              {error?.data?.message || "Could not load your followers."}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="border-red-200 text-red-700 hover:bg-red-50"
            >
              Retry
            </Button>
          </div>
        ) : followers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[var(--color-border)] p-12 text-center shadow-xs">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-cream-light text-brand-deep flex items-center justify-center">
              <LuUsers className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-extrabold text-navy mb-1">
              No followers yet
            </h2>
            <p className="text-sm text-muted-text mb-6 max-w-md mx-auto">
              When food lovers follow your store, you can view and manage them here.
            </p>
            <Button to="/dashboard" variant="primary" size="md">
              Go to Dashboard
            </Button>
          </div>
        ) : (
          <>
            <div
              className={`bg-white rounded-2xl border border-[#E8DFCE] divide-y divide-[#E8DFCE] shadow-[0_4px_16px_rgba(38,38,90,0.04)] transition-opacity ${
                isFetching ? "opacity-70" : "opacity-100"
              }`}
            >
              {followers.map((follower) => {
                const followerName = follower.fullName || "Food Lover";
                const followerInitial = followerName.charAt(0).toUpperCase();
                const isConfirming = confirmingId === follower._id;

                return (
                  <div
                    key={follower._id}
                    className="p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FDF8EE]/75 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-10 w-10 rounded-full border border-[#E8DFCE] bg-[#FBF1DC] text-[#B35E08] text-sm font-extrabold flex items-center justify-center shrink-0 overflow-hidden">
                        {follower.profileImage ? (
                          <img
                            src={follower.profileImage}
                            alt={followerName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          followerInitial
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-bold text-navy truncate">
                          {followerName}
                        </p>
                        <p className="text-xs text-muted-text">
                          Followed on {formatFollowedDate(follower.followedAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                      {isConfirming ? (
                        <>
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            disabled={isRemoving}
                            onClick={() => handleConfirmRemove(follower._id)}
                            className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 shadow-none"
                          >
                            {isRemoving ? "Removing..." : "Confirm Remove"}
                          </Button>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={isRemoving}
                            onClick={() => setConfirmingId(null)}
                            className="px-3 py-1.5 rounded-xl"
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setConfirmingId(follower._id)}
                          aria-label={`Remove ${followerName}`}
                          className="px-3 py-1.5 gap-1.5 rounded-xl border-red-200 bg-red-50/80 hover:bg-red-100 text-red-600 shadow-none"
                        >
                          <LuTrash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <Button
                  type="button"
                  disabled={!pagination.hasPrevPage || isFetching}
                  onClick={() => {
                    setConfirmingId(null);
                    setPage((prev) => Math.max(1, prev - 1));
                  }}
                  variant="outline"
                  size="sm"
                  className="gap-1 bg-white hover:bg-white hover:border-brand disabled:opacity-45"
                >
                  <LuChevronLeft className="w-4 h-4" />
                  Prev
                </Button>

                <span className="text-xs font-bold text-navy px-2 tabular-nums">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>

                <Button
                  type="button"
                  disabled={!pagination.hasNextPage || isFetching}
                  onClick={() => {
                    setConfirmingId(null);
                    setPage((prev) => prev + 1);
                  }}
                  variant="outline"
                  size="sm"
                  className="gap-1 bg-white hover:bg-white hover:border-brand disabled:opacity-45"
                >
                  Next
                  <LuChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Followers;
