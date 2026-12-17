import React from "react";
import { Link } from "react-router-dom";
import {
  LuBookmark,
  LuClapperboard,
  LuHeart,
  LuMessageCircle,
  LuPlus,
  LuVideo,
} from "react-icons/lu";

const STATUS_STYLES = {
  published: {
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/80 shadow-2xs",
    dot: "bg-emerald-500",
    label: "Published",
  },
  featured: {
    pill: "bg-[#FBF1DC] text-[#B35E08] border-[#E08A2B]/35 shadow-2xs",
    dot: "bg-[#E08A2B]",
    label: "Featured",
  },
  draft: {
    pill: "bg-amber-50 text-[#B35E08] border-amber-200/80 shadow-2xs",
    dot: "bg-[#E08A2B]",
    label: "Draft",
  },
};

const RecentReels = ({ recentReels = [], isLoading, isError }) => {
  const latestReels = recentReels.slice(0, 6);

  return (
    <div className="bg-white  border border-[#E8DFCE] p-5 sm:p-6 shadow-[0_4px_20px_rgba(38,38,90,0.04)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-2 border-b border-[#E8DFCE]">
        <div className="flex items-start gap-3">
          <span className="h-10 w-10 rounded-tl-xl rounded-br-xl bg-[#FBF1DC]  text-[#E08A2B] flex items-center justify-center shrink-0 mt-0.5">
            <LuClapperboard className="w-5 h-5" />
          </span>
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#B35E08]">
              Latest Content
            </p>
            <h2 className="text-xl font-extrabold text-navy leading-snug">
              Recent Reels
            </h2>
            <p className="text-xs text-muted-text mt-0.5">
              A quick look at your latest uploaded food reels.
            </p>
          </div>
        </div>

        <Link
          to="/my-reels"
          className="self-start sm:self-auto px-4 py-2 rounded-tl-full rounded-bl-full bg-[#FDF8EE] hover:bg-[#FBF1DC] border border-[#E8DFCE] text-xs font-bold text-navy transition hover:-translate-y-0.5"
        >
          Manage My Reels →
        </Link>
      </div>

      {isLoading ? (
        <div className="divide-y divide-[#E8DFCE]">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="py-4 flex items-center gap-4 animate-pulse">
              <div className="h-16 w-24 sm:h-[72px] sm:w-28 rounded-xl bg-[#FBF1DC] shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-44 rounded bg-[#FBF1DC]" />
                <div className="h-3 w-64 max-w-full rounded bg-[#FDF8EE]" />
              </div>
              <div className="h-6 w-20 rounded-full bg-[#FBF1DC]" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="py-10 text-center">
          <p className="text-sm font-semibold text-red-600">
            Could not load recent reels.
          </p>
          <p className="text-xs text-muted-text mt-1">
            Please refresh the page or check your connection.
          </p>
        </div>
      ) : latestReels.length > 0 ? (
        <div className="divide-y divide-[#E8DFCE]">
          {latestReels.map((reel) => {
            const statusKey = (reel.status || "published").toLowerCase();
            const statusStyle = STATUS_STYLES[statusKey] || STATUS_STYLES.published;
            const likesCount = reel.likeCount ?? reel.likesCount ?? 0;
            const savesCount = reel.savesCount ?? reel.saveCount ?? 0;
            const commentsCount = reel.commentsCount ?? reel.commentCount;

            return (
              <div
                key={reel._id}
                className="group py-3.5 px-2.5 -mx-2.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 transition-colors hover:bg-[#FDF8EE]/90"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="h-20 w-28 sm:h-24 sm:w-36 rounded-tl-2xl rounded-br-2xl rounded-tr-sm rounded-bl-sm bg-[#FBF1DC] border border-[#E8DFCE] overflow-hidden shrink-0 flex items-center justify-center text-[#E08A2B]">
                    {reel.thumbnail ? (
                      <img
                        src={reel.thumbnail}
                        alt={reel.name || "Food reel"}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : reel.video ? (
                      <video
                        src={reel.video}
                        muted
                        playsInline
                        preload="metadata"
                        className="h-full w-full object-cover bg-black transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <LuVideo className="w-5 h-5" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-[15px] font-extrabold text-navy truncate group-hover:text-[#B35E08] transition-colors">
                      {reel.name}
                    </h3>
                    {reel.description && (
                      <p className="text-xs text-muted-text line-clamp-1 mt-0.5">
                        {reel.description}
                      </p>
                    )}

                    <div className="flex items-center gap-4 mt-2 text-xs font-semibold text-muted-text">
                      <span className="inline-flex items-center gap-1">
                        <LuHeart className="w-3.5 h-3.5 text-rose-500" />
                        {likesCount}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <LuBookmark className="w-3.5 h-3.5 text-navy/70" />
                        {savesCount}
                      </span>
                      {typeof commentsCount === "number" && (
                        <span className="inline-flex items-center gap-1">
                          <LuMessageCircle className="w-3.5 h-3.5 text-navy/70" />
                          {commentsCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${statusStyle.pill}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
                    {statusStyle.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="my-4 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-dashed border-[#E8DFCE] bg-[#FDF8EE] px-5 py-7">
          <div className="flex items-center gap-3.5 text-center sm:text-left flex-col sm:flex-row">
            <div className="h-12 w-12 rounded-xl bg-white border border-[#E8DFCE] text-[#E08A2B] flex items-center justify-center shrink-0">
              <LuClapperboard className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-navy">
                No reels uploaded yet
              </h3>
              <p className="text-xs text-muted-text mt-0.5">
                Upload your first dish reel to start attracting food lovers.
              </p>
            </div>
          </div>

          <Link
            to="/create-food"
            className="shrink-0 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-tl-full rounded-bl-full bg-[#E08A2B] hover:bg-brand-hover text-white font-bold text-xs shadow-xs transition"
          >
            <LuPlus className="w-4 h-4" />
            <span>Create Your First Reel</span>
          </Link>
        </div>
      )}
    </div>
  );
};

export default RecentReels;
