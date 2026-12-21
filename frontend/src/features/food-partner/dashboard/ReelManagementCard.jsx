import React, { useRef, useState } from "react";
import {
  LuBookmark,
  LuHeart,
  LuMessageCircle,
  LuPause,
  LuPencil,
  LuPlay,
  LuTrash2,
  LuRefreshCw
} from "react-icons/lu";

const STATUS_BADGE_STYLES = {
  published: {
    pill: "bg-[#DCFCE7] text-[#15803D] border-emerald-200/70",
    dot: "bg-[#16A34A]",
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

const formatDuration = (seconds) => {
  if (!Number.isFinite(seconds) || seconds <= 0) return "";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const ReelManagementCard = ({
  reel,
  viewMode = "grid",
  isDeleting,
  isConfirmingDelete,
  onEdit,
  onUpdateStatus,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
}) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [durationText, setDurationText] = useState("");

  const statusKey = (reel.status || "published").toLowerCase();
  const badge = STATUS_BADGE_STYLES[statusKey] || STATUS_BADGE_STYLES.published;

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      video.play().catch(() => { });
    } else {
      video.pause();
    }
  };

  const renderStatusBadge = () => (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold shadow-2xs ${badge.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
      {badge.label}
    </span>
  );

  const renderStats = () => (
    <div className="flex items-center gap-4 text-xs font-bold text-navy/85">
      <span className="inline-flex items-center gap-1.5">
        <LuHeart className="w-3.5 h-3.5 text-[#E08A2B]" />
        {reel.likeCount ?? 0}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <LuBookmark className="w-3.5 h-3.5 text-navy/80" />
        {reel.savesCount ?? 0}
      </span>
      {typeof reel.commentsCount === "number" && (
        <span className="inline-flex items-center gap-1.5">
          <LuMessageCircle className="w-3.5 h-3.5 text-navy/80" />
          {reel.commentsCount}
        </span>
      )}
    </div>
  );

  const renderActions = (compact = false) =>
    isConfirmingDelete ? (
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={isDeleting}
          onClick={() => onConfirmDelete(reel._id)}
          className="flex-1 py-2 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition cursor-pointer disabled:opacity-60"
        >
          {isDeleting ? "Deleting..." : "Confirm Delete"}
        </button>
        <button
          type="button"
          disabled={isDeleting}
          onClick={onCancelDelete}
          className="py-2 px-3 rounded-xl border border-[#E8DFCE] bg-[#FDF8EE] text-navy text-xs font-bold hover:bg-[#FBF1DC] transition cursor-pointer"
        >
          Cancel
        </button>
      </div>
    ) : (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onEdit(reel)}
          className={`${compact ? "px-3.5 py-2" : "flex-1 py-2.5 px-4"
            } inline-flex items-center justify-center gap-2 rounded-xl bg-[#FDF3E1] hover:bg-[#FBE6C2] text-navy text-xs font-bold transition cursor-pointer`}
        >
          <LuPencil className="w-3.5 h-3.5" />
          <span>Edit</span>
        </button>
        <button
          type="button"
          onClick={() => onUpdateStatus(reel)}
          className={`${compact ? "px-3 py-2" : "flex-1 py-2.5 px-3"
            } inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8DFCE] bg-white hover:bg-[#FBF1DC] text-navy text-xs font-bold transition cursor-pointer`}
        >
          <LuRefreshCw className="w-3.5 h-3.5" />
          <span>Status</span>
        </button>
        <button
          type="button"
          onClick={() => onRequestDelete(reel._id)}
          aria-label={`Delete ${reel.name}`}
          className={`${compact ? "px-3 py-2" : "h-9 w-9 sm:h-10 sm:w-10"
            } inline-flex items-center justify-center gap-1 rounded-xl border border-red-200 bg-red-50/80 hover:bg-red-100 text-red-500 text-xs font-bold transition cursor-pointer shrink-0`}
        >
          <LuTrash2 className="w-4 h-4" />
          {compact && <span>Delete</span>}
        </button>
      </div>
    );

  if (viewMode === "list") {
    return (
      <div className="group p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:bg-[#FDF8EE]/75 transition-colors">
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            onClick={togglePlayback}
            className="relative h-16 w-24 rounded-xl bg-navy/95 border border-[#E8DFCE] overflow-hidden shrink-0 cursor-pointer"
          >
            <video
              ref={videoRef}
              src={reel.video}
              muted
              playsInline
              preload="metadata"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              onLoadedMetadata={(e) =>
                setDurationText(formatDuration(e.currentTarget.duration))
              }
              className="w-full h-full object-cover"
            />
            <span className="absolute inset-0 flex items-center justify-center bg-black/20 text-white">
              {isPlaying ? (
                <LuPause className="w-4 h-4 fill-current" />
              ) : (
                <LuPlay className="w-4 h-4 fill-current ml-0.5" />
              )}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-extrabold text-navy truncate">
                {reel.name}
              </h3>
              {renderStatusBadge()}
            </div>
            <p className="text-xs text-muted-text line-clamp-1 mt-0.5 mb-1.5">
              {reel.description}
            </p>
            {renderStats()}
          </div>
        </div>

        <div className="shrink-0 self-end sm:self-center">
          {renderActions(true)}
        </div>
      </div>
    );
  }

  return (
    <div className="group relative overflow-hidden bg-white rounded-2xl border border-[#E8DFCE] p-3.5 shadow-[0_6px_20px_rgba(38,38,90,0.05)] hover:shadow-[0_12px_28px_rgba(38,38,90,0.09)] hover:-translate-y-0.5 transition-all flex flex-col">
      {/* Subtle Cloche Watermark SVG */}
      <svg
        className="pointer-events-none absolute right-2 bottom-12 w-20 h-20 text-[#FBF1DC]"
        viewBox="0 0 80 80"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M40 16C42 16 43.5 17.5 43.5 19.5C43.5 20.6 43 21.5 42.2 22.1C53.2 23.3 61.8 32.6 62 44H18C18.2 32.6 26.8 23.3 37.8 22.1C37 21.5 36.5 20.6 36.5 19.5C36.5 17.5 38 16 40 16ZM14 48H66C67.1 48 68 48.9 68 50C68 51.1 67.1 52 66 52H14C12.9 52 12 51.1 12 50C12 48.9 12.9 48 14 48Z"
          fill="currentColor"
        />
      </svg>

      {/* Media Preview */}
      <div
        onClick={togglePlayback}
        className="relative aspect-[16/10] rounded-xl bg-navy/95 overflow-hidden cursor-pointer"
      >
        <video
          ref={videoRef}
          src={reel.video}
          muted
          playsInline
          preload="metadata"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          onLoadedMetadata={(e) =>
            setDurationText(formatDuration(e.currentTarget.duration))
          }
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/20" />

        {/* Status Pill (Top Left) */}
        <div className="absolute top-2.5 left-2.5 z-10">
          {renderStatusBadge()}
        </div>

        {/* Center Play / Pause Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            togglePlayback();
          }}
          aria-label={isPlaying ? "Pause reel" : "Play reel"}
          className="absolute inset-0 m-auto h-11 w-11 rounded-full bg-black/45 hover:bg-black/60 backdrop-blur-xs border border-white/45 text-white flex items-center justify-center shadow-md transition-transform duration-200 group-hover:scale-105 cursor-pointer"
        >
          {isPlaying ? (
            <LuPause className="w-4 h-4 fill-current" />
          ) : (
            <LuPlay className="w-4 h-4 fill-current ml-0.5" />
          )}
        </button>

        {/* Duration Pill (Bottom Right) */}
        {durationText && (
          <span className="pointer-events-none absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/65 text-white text-[10px] font-bold tabular-nums">
            {durationText}
          </span>
        )}
      </div>

      {/* Details & Actions */}
      <div className="relative z-10 pt-3 flex flex-col flex-1">
        <h3 className="text-base font-extrabold text-navy line-clamp-1">
          {reel.name}
        </h3>
        <p className="text-xs text-muted-text line-clamp-1 mt-0.5 mb-3">
          {reel.description}
        </p>

        <div className="mb-3.5">{renderStats()}</div>

        <div className="mt-auto">{renderActions(false)}</div>
      </div>
    </div>
  );
};

export default ReelManagementCard;
