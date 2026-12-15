import React from "react";
import { LuChevronDown, LuMenu, LuPlus, LuStore, LuUser } from "react-icons/lu";
import Logo from "../../../components/Logo";
import { BRAND } from "../../../config/brand";

export const MobileDashboardTopBar = ({
  partnerName,
  partnerInitial,
  partnerAvatar,
  onOpenDrawer,
  onOpenProfile,
}) => (
  <header className="lg:hidden sticky top-0 z-40 bg-[#26265A] text-white px-4 py-2.5 flex items-center justify-between shadow-sm">
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onOpenDrawer}
        aria-label="Open dashboard menu"
        className="p-2 rounded-lg bg-white/10 hover:bg-white/15 text-white cursor-pointer"
      >
        <LuMenu className="w-5 h-5" />
      </button>
      <Logo size="sm" themeMode="light" to={null} />
    </div>

    <button
      type="button"
      onClick={onOpenProfile}
      aria-label="Open My Profile"
      className="h-8 w-8 rounded-full border-2 border-brand bg-white text-brand-deep font-extrabold text-xs flex items-center justify-center overflow-hidden cursor-pointer"
    >
      {partnerAvatar ? (
        <img
          src={partnerAvatar}
          alt={partnerName}
          className="h-full w-full object-cover"
        />
      ) : (
        partnerInitial
      )}
    </button>
  </header>
);

export const DesktopTopBar = ({
  partnerName,
  partnerInitial,
  partnerAvatar,
  onOpenProfile,
}) => (
  <div className="hidden lg:flex items-center justify-between px-6 py-2.5 bg-white border-b border-slate-200/80">
    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
      <LuStore className="w-3.5 h-3.5 text-brand" />
      <span>Business Partner Dashboard</span>
    </p>

    <button
      type="button"
      onClick={onOpenProfile}
      className="inline-flex items-center gap-2 rounded-full py-1 px-2 hover:bg-slate-100 transition cursor-pointer"
    >
      <span className="h-7 w-7 rounded-full border border-brand/70 bg-slate-100 text-navy flex items-center justify-center text-xs font-extrabold overflow-hidden">
        {partnerAvatar ? (
          <img
            src={partnerAvatar}
            alt={partnerName}
            className="h-full w-full object-cover"
          />
        ) : (
          partnerInitial
        )}
      </span>
      <span className="text-xs font-bold text-navy max-w-[140px] truncate">
        {partnerName}
      </span>
      <LuChevronDown className="w-3.5 h-3.5 text-slate-400" />
    </button>
  </div>
);

const DashboardHeader = ({
  partnerName,
  onCreateClick,
  onViewPublicProfile,
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/70 text-[11px] font-bold text-brand-deep mb-2">
          <LuStore className="w-3 h-3" />
          Business Partner Dashboard
        </span>
        <h1 className="text-xl sm:text-2xl font-extrabold text-navy tracking-tight">
          Welcome back, <span className="text-brand">{partnerName}!</span>
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Share your delicious creations and grow your business on {BRAND.name}.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onCreateClick}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-xs shadow-xs transition cursor-pointer"
        >
          <LuPlus className="w-3.5 h-3.5" />
          Create Reel
        </button>
        <button
          type="button"
          onClick={onViewPublicProfile}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-navy font-bold text-xs transition cursor-pointer"
        >
          <LuUser className="w-3.5 h-3.5 text-slate-500" />
          <span>View Public Profile</span>
        </button>
      </div>
    </div>
  );
};

export default DashboardHeader;
