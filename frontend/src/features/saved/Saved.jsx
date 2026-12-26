import React from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { LuBookmark, LuStore, LuHeart, LuPlay } from "react-icons/lu";
import { BsBookmarkFill } from "react-icons/bs";
import {
  useGetSavedFoodsQuery,
  useSaveFoodMutation,
} from "../../store/apiSlice";

const Saved = () => {
  const { data: savedItems = [], isLoading, error } = useGetSavedFoodsQuery();
  const [saveFood, { isLoading: isUpdating }] = useSaveFoodMutation();

  const validSaved = savedItems.filter((item) => item?.food);
  const isUnauthorized = error?.status === 401;
  const isEmpty = !isLoading && (error?.status === 404 || (!error && validSaved.length === 0));

  const handleUnsave = async (foodId) => {
    try {
      await saveFood(foodId).unwrap();
      toast.success("Removed from saved reels");
    } catch (err) {
      toast.error(err?.data?.message || "Failed to remove reel");
    }
  };

  return (
    <div className="min-h-[calc(100dvh-72px)] bg-cream pt-8 pb-16 md:pt-12 md:pb-20">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-brand-deep">
              <LuBookmark className="w-3.5 h-3.5" />
              Your Collection
            </span>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-navy">
              Saved Food Reels
            </h1>
          </div>

          <Link
            to="/reels"
            className="self-start sm:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-tl-full rounded-bl-full bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm shadow-sm transition"
          >
            <LuPlay className="w-3.5 h-3.5 fill-current" />
            <span>Explore Reels</span>
          </Link>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="h-9 w-9 rounded-full border-4 border-brand/30 border-t-brand animate-spin" />
            <p className="text-sm font-semibold text-muted-text">
              Loading your saved reels...
            </p>
          </div>
        )}

        {/* Unauthorized (Not logged in) */}
        {!isLoading && isUnauthorized && (
          <div className="max-w-md mx-auto bg-white rounded-2xl border border-[var(--color-border)] p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cream text-brand-deep mb-4">
              <LuBookmark className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-extrabold text-navy">
              Sign in to view saved reels
            </h2>
            <p className="mt-1.5 text-sm text-muted-text">
              Login with your Food Lover account to access dishes you&apos;ve saved.
            </p>
            <Link
              to="/auth"
              className="mt-5 inline-block px-6 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-sm transition"
            >
              Login / Register
            </Link>
          </div>
        )}

        {/* Empty State (404 from API or 0 items) */}
        {isEmpty && (
          <div className="max-w-md mx-auto bg-white rounded-2xl border border-[var(--color-border)] p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cream text-brand-deep mb-4">
              <LuBookmark className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-extrabold text-navy">
              No saved reels yet
            </h2>
            <p className="mt-1.5 text-sm text-muted-text">
              Tap the bookmark icon on any food reel to save it here for later.
            </p>
            <Link
              to="/reels"
              className="mt-5 inline-block px-6 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-sm transition"
            >
              Watch Food Reels
            </Link>
          </div>
        )}

        {/* Generic Error */}
        {!isLoading && error && !isUnauthorized && error?.status !== 404 && (
          <div className="max-w-md mx-auto bg-white rounded-2xl border border-red-200 p-6 text-center text-sm text-red-700 font-medium">
            {error?.data?.message || "Failed to load saved reels."}
          </div>
        )}

        {/* Saved Reels Grid */}
        {!isLoading && validSaved.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {validSaved.map((entry) => {
              const food = entry.food;
              return (
                <div
                  key={entry._id || food._id}
                  className="bg-white rounded-2xl overflow-hidden border border-[var(--color-border)] shadow-sm hover:shadow-md transition flex flex-col"
                >
                  {/* Compact Video Preview */}
                  <div className="relative h-52 sm:h-56 bg-black overflow-hidden group">
                    <video
                      src={food.video}
                      muted
                      playsInline
                      loop
                      preload="metadata"
                      onMouseEnter={(e) => e.currentTarget.play().catch(() => { })}
                      onMouseLeave={(e) => {
                        e.currentTarget.pause();
                        e.currentTarget.currentTime = 0;
                      }}
                      className="w-full h-full object-cover"
                    />

                    {/* Unsave Button */}
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleUnsave(food._id)}
                      aria-label="Remove from saved"
                      title="Remove from saved"
                      className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-md text-brand transition cursor-pointer"
                    >
                      <BsBookmarkFill className="w-4 h-4" />
                    </button>

                    {/* Stats pill */}
                    <div className="absolute bottom-3 left-3 flex items-center gap-3 px-3 py-1 rounded-full bg-black/55 backdrop-blur-md text-white text-xs font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <LuHeart className="w-3.5 h-3.5 text-red-400" />
                        {food.likeCount || 0}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <LuBookmark className="w-3.5 h-3.5 text-brand" />
                        {food.savesCount || 0}
                      </span>
                    </div>
                  </div>

                  {/* Card Info */}
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      {food.name && (
                        <h3 className="text-base font-extrabold text-navy line-clamp-1">
                          {food.name}
                        </h3>
                      )}
                      <p className="text-xs sm:text-sm text-muted-text line-clamp-2 mt-1">
                        {food.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--color-border)]">
                      <Link
                        to={`/food-partner/${food.foodPartner?._id || food.foodPartner}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-tl-full rounded-bl-full bg-brand hover:bg-brand-hover text-white font-bold text-xs transition"
                      >
                        <LuStore className="w-3.5 h-3.5" />
                        <span>Visit Store</span>
                      </Link>

                      <Link
                        to="/reels"
                        className="text-xs font-bold text-navy hover:text-brand-deep transition"
                      >
                        Watch in Feed →
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Saved;
