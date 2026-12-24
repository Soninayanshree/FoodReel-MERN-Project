import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  LuCalendar,
  LuChevronLeft,
  LuChevronRight,
  LuMail,
  LuPower,
  LuSearch,
  LuUsers,
  LuX,
} from "react-icons/lu";
import {
  useActivateUserMutation,
  useDeactivateUserMutation,
  useGetAdminUsersQuery,
} from "../../store/apiSlice";
import { ROLES } from "../../constants/roles.constant";
import Button from "../../components/common/Button";

const ACTIVE_FILTERS = [
  { value: "", label: "All" },
  { value: "true", label: "Active" },
  { value: "false", label: "Deactivated" },
];

const formatJoinDate = (dateValue) => {
  if (!dateValue) return "";
  return new Date(dateValue).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const AdminUsers = () => {
  const [page, setPage] = useState(1);
  const [isActiveFilter, setIsActiveFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [busyUserId, setBusyUserId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetAdminUsersQuery({
    page,
    limit: 10,
    q: debouncedQuery,
    isActive: isActiveFilter,
  });

  const [activateUser] = useActivateUserMutation();
  const [deactivateUser] = useDeactivateUserMutation();

  const users = (data?.users || []).filter((u) => u.role !== ROLES.ADMIN);
  const pagination = data?.pagination || {
    totalItems: 0,
    totalPages: 0,
    currentPage: 1,
    hasNextPage: false,
    hasPrevPage: false,
  };

  const handleToggleActive = async (user) => {
    if (!user?._id || busyUserId) return;
    const currentlyActive = user.isActive !== false;
    setBusyUserId(user._id);

    try {
      const action = currentlyActive ? deactivateUser : activateUser;
      const res = await action(user._id).unwrap();
      toast.success(
        res?.message ||
          (currentlyActive
            ? "User deactivated successfully"
            : "User activated successfully")
      );
    } catch (err) {
      toast.error(err?.data?.message || "Action failed. Please try again.");
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#B35E08]">
            Management
          </p>
          <div className="mt-1 flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy">
              Users
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FBF1DC] border border-[#E8DFCE] text-xs font-bold text-navy tabular-nums">
              {pagination.totalItems}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-text">
            View registered Food Lovers and manage account activation status.
          </p>
        </div>

        {/* Search + Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <LuSearch className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-navy/50 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full pl-9 pr-8 py-2 rounded-full border border-[#E8DFCE] bg-white text-xs sm:text-sm text-navy placeholder:text-muted-text/75 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            {searchInput && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchInput("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-navy/50 hover:text-navy cursor-pointer"
              >
                <LuX className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {ACTIVE_FILTERS.map((tab) => {
              const active = isActiveFilter === tab.value;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => {
                    setIsActiveFilter(tab.value);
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
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="bg-white border border-[#E8DFCE] divide-y divide-[#E8DFCE]">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="p-4 sm:p-5 flex items-center justify-between gap-4 animate-pulse">
              <div className="flex items-center gap-3.5">
                <div className="h-10 w-10 rounded-full bg-[#FBF1DC] shrink-0" />
                <div className="space-y-2">
                  <div className="h-4 w-36 rounded bg-[#FBF1DC]" />
                  <div className="h-3 w-48 rounded bg-[#FDF8EE]" />
                </div>
              </div>
              <div className="h-8 w-24 rounded bg-[#FDF8EE]" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="bg-white border border-red-200 p-6 text-center space-y-3">
          <p className="text-sm font-semibold text-red-700">
            {error?.data?.message || "Failed to load Users."}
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
      ) : users.length === 0 ? (
        <div className="bg-white border border-[#E8DFCE] p-10 text-center space-y-2">
          <LuUsers className="w-7 h-7 text-[#E08A2B] mx-auto" />
          <h2 className="text-base font-extrabold text-navy">
            {debouncedQuery || isActiveFilter
              ? "No matching Users found"
              : "No Users found"}
          </h2>
          <p className="text-xs sm:text-sm text-muted-text">
            {debouncedQuery || isActiveFilter
              ? "Try clearing your search or changing the active filter."
              : "Registered Food Lovers will appear here."}
          </p>
        </div>
      ) : (
        <>
          <div
            className={`bg-white border border-[#E8DFCE] divide-y divide-[#E8DFCE] transition-opacity ${
              isFetching ? "opacity-70" : "opacity-100"
            }`}
          >
            {users.map((user) => {
              const userName = user.fullName || "Food Lover";
              const initial = userName.charAt(0).toUpperCase();
              const isUserActive = user.isActive !== false;
              const isBusy = busyUserId === user._id;

              return (
                <div
                  key={user._id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FDF8EE]/60 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <div className="h-10 w-10 rounded-full border border-[#E8DFCE] bg-[#FBF1DC] text-[#B35E08] font-extrabold text-sm flex items-center justify-center shrink-0 overflow-hidden">
                      {user.profileImage ? (
                        <img
                          src={user.profileImage}
                          alt={userName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        initial
                      )}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm sm:text-base font-extrabold text-navy truncate">
                          {userName}
                        </h2>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                            isUserActive
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-red-50 text-red-700 border-red-200"
                          }`}
                        >
                          {isUserActive ? "Active" : "Deactivated"}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-text">
                        {user.email && (
                          <span className="inline-flex items-center gap-1 break-all">
                            <LuMail className="w-3.5 h-3.5 text-[#B35E08] shrink-0" />
                            {user.email}
                          </span>
                        )}
                        {user.createdAt && (
                          <span className="inline-flex items-center gap-1">
                            <LuCalendar className="w-3.5 h-3.5 text-[#B35E08] shrink-0" />
                            Joined {formatJoinDate(user.createdAt)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 self-end sm:self-auto">
                    <Button
                      type="button"
                      variant={isUserActive ? "secondary" : "primary"}
                      size="sm"
                      disabled={isBusy}
                      onClick={() => handleToggleActive(user)}
                      className="px-3.5 py-1.5 rounded-xl shadow-none"
                    >
                      <LuPower className="w-3.5 h-3.5" />
                      <span>
                        {isBusy
                          ? "Updating..."
                          : isUserActive
                            ? "Deactivate"
                            : "Activate"}
                      </span>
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

export default AdminUsers;
