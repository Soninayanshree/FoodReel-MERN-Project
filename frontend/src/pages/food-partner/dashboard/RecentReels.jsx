import React from "react";
import { LuClapperboard, LuPlus } from "react-icons/lu";

const RecentReels = ({ onManageClick, onCreateClick }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-extrabold text-navy flex items-center gap-2">
            <LuClapperboard className="w-4 h-4 text-brand" />
            <span>Recent Reels</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Quick snapshot of your latest uploaded food reels.
          </p>
        </div>

        <button
          type="button"
          onClick={onManageClick}
          className="self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-navy transition cursor-pointer"
        >
          Manage My Reels →
        </button>
      </div>

      {/* Horizontal Ready State */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 rounded-xl border border-dashed border-slate-200 bg-[#F5F6FA]/70 px-5 py-6">
        <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
          <div className="h-12 w-12 rounded-xl bg-white border border-slate-200 text-brand flex items-center justify-center shrink-0 shadow-2xs">
            <LuClapperboard className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-navy">
              No recent reels to preview yet
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 max-w-md">
              Upload a short dish video to showcase your menu to nearby food lovers.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCreateClick}
          className="shrink-0 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-xs shadow-xs transition cursor-pointer"
        >
          <LuPlus className="w-4 h-4" />
          <span>Create Your First Reel</span>
        </button>
      </div>
    </div>
  );
};

export default RecentReels;
