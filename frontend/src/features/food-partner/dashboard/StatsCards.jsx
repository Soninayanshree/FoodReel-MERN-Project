import React, { useEffect, useState } from "react";
import {
  LuBookmarkCheck,
  LuCircleCheck,
  LuFilePen,
  LuFilm,
  LuFlame,
  LuHeart,
  LuMessagesSquare,
  LuUsers,
} from "react-icons/lu";


const STAT_ITEMS = [
  {
    key: "totalReels",
    label: "Total Reels",
    icon: LuFilm,
    iconStyle: "bg-[#FBF1DC] text-[#E08A2B]",
  },
  {
    key: "publishedReels",
    label: "Published",
    icon: LuCircleCheck,
    iconStyle: "bg-[#FBF1DC] text-[#E08A2B]",
  },
  {
    key: "draftReels",
    label: "Drafts",
    icon: LuFilePen,
    iconStyle: "bg-[#FBF1DC] text-[#E08A2B]",
  },
  {
    key: "featuredReels",
    label: "Featured",
    icon: LuFlame,
    iconStyle: "bg-[#FBF1DC] text-[#E08A2B]",
  },
  {
    key: "totalLikes",
    label: "Total Likes",
    icon: LuHeart,
    iconStyle: "bg-[#FBF1DC] text-[#E08A2B]",
  },
  {
    key: "totalSaves",
    label: "Total Saves",
    icon: LuBookmarkCheck,
    iconStyle: "bg-[#FBF1DC] text-[#E08A2B]",
  },
  {
    key: "totalComments",
    label: "Total Comments",
    icon: LuMessagesSquare,
    iconStyle: "bg-[#FBF1DC] text-[#E08A2B]",
  },
  {
    key: "followersCount",
    label: "Followers",
    icon: LuUsers,
    iconStyle: "bg-[#FBF1DC] text-[#E08A2B]",
  },
];


const StatCard = ({
  label,
  value = 0,
  icon: Icon,
  iconStyle,
  waveColor,
  isLoading,
  onClick,
}) => {
  const numericTarget = Number(value) || 0;
  const [displayValue, setDisplayValue] = useState(numericTarget);

  useEffect(() => {
    if (isLoading) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setDisplayValue(numericTarget);
      return;
    }

    if (numericTarget === 0) {
      setDisplayValue(0);
      return;
    }

    let rafId;
    const duration = 550;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(numericTarget * eased));

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [numericTarget, isLoading]);

  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`group relative overflow-hidden rounded-tl-lg rounded-br-lg border border-[#E8DFCE]/85 bg-white px-4 py-4 pb-5 shadow-[0_6px_18px_rgba(38,38,90,0.05)] flex items-center gap-3.5 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_12px_26px_rgba(38,38,90,0.09)] ${onClick ? "cursor-pointer" : ""}`}
    >

      {/* Circular Pastel Icon */}
      <span
        className={`relative z-10 h-11 w-11 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 ${iconStyle}`}
      >
        <Icon className="w-5 h-5" />
      </span>

      {/* Bold Stat Count & Label */}
      <div className="relative z-10 min-w-0">
        {isLoading ? (
          <div className="h-6 w-10 rounded bg-[#FBF1DC] animate-pulse mb-1" />
        ) : (
          <p className="text-2xl font-extrabold text-navy leading-none tracking-tight tabular-nums">
            {displayValue}
          </p>
        )}
        <p className="text-[11px] sm:text-xs font-semibold text-muted-text truncate mt-1">
          {label}
        </p>
      </div>

      {/* <Icon className={`w-16 h-16 opacity-14 absolute -bottom-4 -right-4 ${iconStyle}`} /> */}
    </div>
  );
};

const StatsCards = ({ stats, isLoading, onFollowersClick }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-8 gap-3.5">
      {STAT_ITEMS.map((item) => (
        <StatCard
          key={item.key}
          label={item.label}
          value={stats?.[item.key] ?? 0}
          icon={item.icon}
          iconStyle={item.iconStyle}
          // waveColor={item.waveColor}
          isLoading={isLoading}
          onClick={item.key === "followersCount" ? onFollowersClick : undefined}
        />
      ))}
    </div>
  );
};

export default StatsCards;
