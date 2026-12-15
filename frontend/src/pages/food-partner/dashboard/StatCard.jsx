import React from "react";

const StatCard = ({ label, value = "--", icon: Icon, iconStyle }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex items-center gap-3">
      <span
        className={`h-9 w-9 rounded-lg border flex items-center justify-center shrink-0 ${iconStyle}`}
      >
        <Icon className="w-4 h-4" />
      </span>
      <div className="min-w-0">
        <p className="text-lg font-extrabold text-navy leading-tight tracking-tight">
          {value}
        </p>
        <p className="text-[11px] font-semibold text-slate-500 truncate mt-0.5">
          {label}
        </p>
      </div>
    </div>
  );
};

export default StatCard;
