import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import {
  LuChevronLeft,
  LuChevronRight,
  LuClapperboard,
  LuLayoutGrid,
  LuLayoutList,
  LuPlus,
  LuSearch,
  LuX,
} from "react-icons/lu";
import ReelManagementCard from "./dashboard/ReelManagementCard";
import { ROLES } from "../../constants/roles.constant";
import {
  useDeleteFoodMutation,
  useGetMyReelsQuery,
  useUpdateFoodMutation,
  useUpdateFoodStatusMutation,
} from "../../store/apiSlice";

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "published", label: "Published" },
  { value: "featured", label: "Featured" },
  { value: "draft", label: "Draft" },
];

const STATUS_BADGE_STYLES = {
  published: {
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    dot: "bg-emerald-500",
    label: "Published",
  },
  featured: {
    pill: "bg-[#FBF1DC] text-[#B35E08] border-[#E08A2B]/35",
    dot: "bg-[#E08A2B]",
    label: "Featured",
  },
  draft: {
    pill: "bg-amber-50 text-[#B35E08] border-amber-200/80",
    dot: "bg-[#E08A2B]",
    label: "Draft",
  },
};

const MyReels = ({ embedded = false, onCreateClick }) => {
  const { role } = useSelector((state) => state.auth);
  const isPartner = role === ROLES.FOOD_PARTNER;

  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "list"
  const [statusFilter, setStatusFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const [editingReel, setEditingReel] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStatus, setEditStatus] = useState("published");
  const [editMode, setEditMode] = useState("full");

  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isFetching, isError, error } = useGetMyReelsQuery(
    {
      page,
      limit: 8,
      q: debouncedQuery,
      status: statusFilter,
    },
    { skip: !isPartner }
  );

  const [updateFood, { isLoading: isUpdating }] = useUpdateFoodMutation();
  const [updateFoodStatus, { isLoading: isUpdatingStatus }] =
    useUpdateFoodStatusMutation();
  const [deleteFood, { isLoading: isDeleting }] = useDeleteFoodMutation();

  const reels = data?.foodItems || [];
  const pagination = data?.pagination || {
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    hasNextPage: false,
    hasPrevPage: false,
  };

  const handleStatusChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const openEditModal = (reel) => {
    setEditingReel(reel);
    setEditName(reel.name || "");
    setEditDescription(reel.description || "");
    setEditStatus(reel.status || "published");
    setEditMode("full");
  };

  const closeEditModal = () => {
    setEditingReel(null);
    setEditName("");
    setEditDescription("");
    setEditStatus("published");
    setEditMode("full");
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!editingReel) return;

    try {
      if (editMode === "status") {
        await updateFoodStatus({
          id: editingReel._id,
          status: editStatus,
        }).unwrap();
      } else {
        await updateFood({
          id: editingReel._id,
          name: editName.trim(),
          description: editDescription.trim(),
          status: editStatus,
        }).unwrap();
      }

      toast.success(
        editMode === "status"
          ? "Reel status updated successfully!"
          : "Reel updated successfully!"
      );

      closeEditModal();
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update reel");
    }
  };

  const openStatusModal = (reel) => {
    setEditingReel(reel);
    setEditStatus(reel.status || "published");
    setEditMode("status");
  };

  const handleConfirmDelete = async (id) => {
    try {
      await deleteFood(id).unwrap();
      toast.success("Reel deleted successfully!");
      setDeletingId(null);
      if (reels.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      }
    } catch (err) {
      toast.error(err?.data?.message || "Failed to delete reel");
    }
  };

  if (!isPartner) {
    return (
      <div className="min-h-[calc(100dvh-72px)] bg-cream flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[var(--color-border)] p-8 text-center shadow-sm">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-cream-light text-brand-deep flex items-center justify-center">
            <LuClapperboard className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-navy mb-2">
            Food Partner Access Only
          </h1>
          <p className="text-sm text-muted-text mb-6">
            Sign in with a Food Partner account to manage, edit, and publish your food reels.
          </p>
          <Link
            to="/auth"
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-sm transition"
          >
            Go to Partner Login
          </Link>
        </div>
      </div>
    );
  }

  const content = (
    <>
      <div className={embedded ? "" : "w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"}>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-brand-deep mb-1 flex items-center gap-1.5">
              <LuClapperboard className="w-3.5 h-3.5" />
              Partner Studio
            </p>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-navy">
                My Food Reels
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-cream-light border border-[var(--color-border)] text-xs font-bold text-navy">
                {pagination.totalItems} {pagination.totalItems === 1 ? "Reel" : "Reels"}
              </span>
            </div>
          </div>

          {onCreateClick ? (
            <button
              type="button"
              onClick={onCreateClick}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-tl-full rounded-bl-full bg-brand hover:bg-brand-hover text-white font-bold text-sm shadow-sm transition self-start sm:self-auto cursor-pointer"
            >
              <LuPlus className="w-4 h-4" />
              Create Food Reel
            </button>
          ) : (
            <Link
              to="/create-food"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-tl-full rounded-bl-full bg-brand hover:bg-brand-hover text-white font-bold text-sm shadow-sm transition self-start sm:self-auto"
            >
              <LuPlus className="w-4 h-4" />
              Create Food Reel
            </Link>
          )}
        </div>

        {/* Search & Status Filters */}
        <div className="bg-white border border-[var(--color-border)] p-4 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
          <div className="relative flex-1 max-w-md">
            <LuSearch className="w-4 h-4 text-muted-text absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search your reels by name or description..."
              className="w-full pl-10 pr-9 py-2 rounded-tl-full rounded-bl-full border border-[var(--color-border)] bg-cream-light/50 text-sm text-navy placeholder:text-muted-text/70 outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-text hover:text-navy cursor-pointer"
              >
                <LuX className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {STATUS_TABS.map((tab) => {
                const active = statusFilter === tab.value;
                return (
                  <button
                    key={tab.value || "all"}
                    type="button"
                    onClick={() => handleStatusChange(tab.value)}
                    className={`px-3.5 py-1.5 rounded-tl-full rounded-bl-full text-xs font-bold transition cursor-pointer ${active
                      ? "bg-navy text-white shadow-xs"
                      : "bg-cream-light text-navy border border-[var(--color-border)] hover:border-brand"
                      }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Card / List View Switcher */}
            <div
              className="inline-flex items-center rounded-full bg-cream-light p-1 border border-[var(--color-border)]"
              role="group"
              aria-label="View mode"
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Card view"
                title="Card view"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${viewMode === "grid"
                  ? "bg-white text-navy shadow-2xs"
                  : "text-muted-text hover:text-navy"
                  }`}
              >
                <LuLayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="List view"
                title="List view"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${viewMode === "list"
                  ? "bg-white text-navy shadow-2xs"
                  : "text-muted-text hover:text-navy"
                  }`}
              >
                <LuLayoutList className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-[var(--color-border)] p-3.5 overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/10] rounded-xl bg-cream-light" />
                <div className="pt-3 space-y-2">
                  <div className="h-4 bg-cream-light rounded w-2/3" />
                  <div className="h-3 bg-cream-light rounded w-full" />
                  <div className="h-9 bg-cream-light rounded-xl w-full mt-3" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="bg-white rounded-xl border border-[var(--color-border)] p-8 text-center">
            <p className="text-sm font-semibold text-red-600 mb-2">
              {error?.data?.message || "Could not load your reels."}
            </p>
            <p className="text-xs text-muted-text">
              Please make sure you are logged in as a Food Partner.
            </p>
          </div>
        ) : reels.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[var(--color-border)] p-12 text-center shadow-xs">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-cream-light text-brand-deep flex items-center justify-center">
              <LuClapperboard className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-extrabold text-navy mb-1">
              {debouncedQuery || statusFilter ? "No matching reels found" : "No reels uploaded yet"}
            </h2>
            <p className="text-sm text-muted-text mb-6 max-w-md mx-auto">
              {debouncedQuery || statusFilter
                ? "Try clearing your search or switching the status filter."
                : "Upload your first short food video to showcase your dishes on RasaRoute."}
            </p>
            {!(debouncedQuery || statusFilter) && (
              <Link
                to="/create-food"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-sm transition"
              >
                <LuPlus className="w-4 h-4" />
                Upload First Reel
              </Link>
            )}
          </div>
        ) : (
          <>
            {viewMode === "list" ? (
              <div
                className={`bg-white rounded-2xl border border-[#E8DFCE] divide-y divide-[#E8DFCE] shadow-[0_4px_16px_rgba(38,38,90,0.04)] transition-opacity ${isFetching ? "opacity-70" : "opacity-100"
                  }`}
              >
                {reels.map((reel) => (
                  <ReelManagementCard
                    key={reel._id}
                    reel={reel}
                    viewMode="list"
                    isDeleting={isDeleting}
                    isConfirmingDelete={deletingId === reel._id}
                    onEdit={openEditModal}
                    onUpdateStatus={openStatusModal}
                    onRequestDelete={setDeletingId}
                    onConfirmDelete={handleConfirmDelete}
                    onCancelDelete={() => setDeletingId(null)}
                  />
                ))}
              </div>
            ) : (
              <div
                className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 transition-opacity ${isFetching ? "opacity-70" : "opacity-100"
                  }`}
              >
                {reels.map((reel) => (
                  <ReelManagementCard
                    key={reel._id}
                    reel={reel}
                    viewMode="grid"
                    isDeleting={isDeleting}
                    isConfirmingDelete={deletingId === reel._id}
                    onEdit={openEditModal}
                    onUpdateStatus={openStatusModal}
                    onRequestDelete={setDeletingId}
                    onConfirmDelete={handleConfirmDelete}
                    onCancelDelete={() => setDeletingId(null)}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={!pagination.hasPrevPage || isFetching}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-white border border-[var(--color-border)] text-xs font-bold text-navy hover:border-brand disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition"
                >
                  <LuChevronLeft className="w-4 h-4" />
                  Prev
                </button>

                <span className="text-xs font-bold text-navy px-2">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={!pagination.hasNextPage || isFetching}
                  onClick={() => setPage((prev) => prev + 1)}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-white border border-[var(--color-border)] text-xs font-bold text-navy hover:border-brand disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition"
                >
                  Next
                  <LuChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit Reel Modal */}
      {editingReel && (
        <div className="fixed inset-0 z-50 bg-navy/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-[var(--color-border)] shadow-xl p-6">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[var(--color-border)]">
              <h2 className="text-lg font-extrabold text-navy">
                {editMode === "status" ? "Update Reel Status" : "Edit Reel"}
              </h2>
              <button
                type="button"
                onClick={closeEditModal}
                aria-label="Close edit modal"
                className="p-1.5 rounded-lg text-muted-text hover:text-navy hover:bg-cream-light cursor-pointer"
              >
                <LuX className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              {editMode === "full" && (
                <>
                  <div>
                    <label className="block mb-1.5 text-xs font-bold text-navy">
                      Food Name
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                    />
                  </div>

                  <div>
                    <label className="block mb-1.5 text-xs font-bold text-navy">
                      Description
                    </label>
                    <textarea
                      rows="3"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 resize-none"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block mb-1.5 text-xs font-bold text-navy">
                  Status
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {["published", "featured", "draft"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setEditStatus(opt)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold capitalize border transition cursor-pointer ${editStatus === opt
                        ? "bg-navy text-white border-navy"
                        : "bg-cream-light text-navy border-[var(--color-border)] hover:border-brand"
                        }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="flex-1 py-2.5 rounded-full border border-[var(--color-border)] bg-cream-light text-navy font-bold text-sm hover:bg-cream transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating || isUpdatingStatus}
                  className="flex-1 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-sm transition cursor-pointer disabled:opacity-60"
                >
                  {isUpdating || isUpdatingStatus
                    ? "Saving..."
                    : editMode === "status"
                      ? "Update Status"
                      : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );

  if (embedded) {
    return content;
  }

  return (
    <div className="min-h-[calc(100dvh-72px)] bg-cream py-6 sm:py-8">
      {content}
    </div>
  );
};

export default MyReels;
