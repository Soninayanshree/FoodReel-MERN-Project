import React from "react";
import {
  LuBookmark,
  LuCheck,
  LuFileText,
  LuHeart,
  LuMessageCircle,
  LuPlay,
  LuSparkles,
} from "react-icons/lu";
import StatCard from "./StatCard";

const STAT_ITEMS = [
  {
    key: "totalReels",
    label: "Total Reels",
    value: "--",
    icon: LuPlay,
    iconStyle: "bg-amber-50 text-brand border-amber-200/70",
  },
  {
    key: "published",
    label: "Published",
    value: "--",
    icon: LuCheck,
    iconStyle: "bg-emerald-50 text-emerald-600 border-emerald-200/70",
  },
  {
    key: "drafts",
    label: "Drafts",
    value: "--",
    icon: LuFileText,
    iconStyle: "bg-slate-100 text-navy border-slate-200",
  },
  {
    key: "featured",
    label: "Featured",
    value: "--",
    icon: LuSparkles,
    iconStyle: "bg-orange-50 text-brand-deep border-orange-200/70",
  },
  {
    key: "totalLikes",
    label: "Total Likes",
    value: "--",
    icon: LuHeart,
    iconStyle: "bg-rose-50 text-rose-500 border-rose-200/70",
  },
  {
    key: "saves",
    label: "Total Saves",
    value: "--",
    icon: LuBookmark,
    iconStyle: "bg-violet-50 text-violet-600 border-violet-200/70",
  },
  {
    key: "comments",
    label: "Total Comments",
    value: "--",
    icon: LuMessageCircle,
    iconStyle: "bg-sky-50 text-sky-600 border-sky-200/70",
  },
];

const StatsCards = () => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
      {STAT_ITEMS.map((item) => (
        <StatCard
          key={item.key}
          label={item.label}
          value={item.value}
          icon={item.icon}
          iconStyle={item.iconStyle}
        />
      ))}
    </div>
  );
};

export default StatsCards;
