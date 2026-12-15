import React from "react";
import {
  LuChevronsLeft,
  LuChevronsRight,
  LuClapperboard,
  LuExternalLink,
  LuLayoutDashboard,
  LuLogOut,
  LuPlus,
  LuStore,
  LuUser,
  LuX,
} from "react-icons/lu";
import Logo from "../../../assets/images/rasaroute-logo.png";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LuLayoutDashboard },
  { id: "my-reels", label: "My Reels", icon: LuClapperboard },
  { id: "create", label: "Create Reel", icon: LuPlus },
  { id: "profile", label: "My Profile", icon: LuUser },
];

const PartnerSidebar = ({
  activeTab,
  collapsed,
  mobileOpen,
  partnerName,
  partnerInitial,
  partnerAvatar,
  isLoggingOut,
  onSelectTab,
  onToggleCollapse,
  onCloseMobile,
  onViewPublicProfile,
  onLogoutClick,
}) => {
  const renderNavContent = (isCompact) => (
    <div className="flex h-full flex-col justify-between bg-[#26265A] text-white select-none">
      <div>
        {/* Brand Logo + Collapse / Close Control */}
        <div
          className={`flex items-center border-b border-white/10 py-4 ${isCompact ? "justify-center px-2" : "justify-between px-4"
            }`}
        >
          <img
            src={Logo}
            alt="RasaRoute"
            className={`object-contain shrink-0 ${isCompact ? "h-10 w-12" : "h-12 w-40"
              }`}
          />

          {!isCompact && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <LuX className="w-5 h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleCollapse}
            title={isCompact ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={isCompact ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden lg:flex h-7 w-7 items-center justify-center rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            {isCompact ? (
              <LuChevronsRight className="w-4 h-4" />
            ) : (
              <LuChevronsLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Partner Identity */}
        <div
          className={`flex items-center border-b border-white/10 py-3.5 ${isCompact ? "justify-center px-2" : "gap-3 px-4"
            }`}
          title={isCompact ? `${partnerName} · Business Partner` : undefined}
        >
          <div className="h-9 w-9 rounded-full border-2 border-brand/80 bg-white text-brand-deep flex items-center justify-center font-extrabold text-xs shrink-0 overflow-hidden">
            {partnerAvatar ? (
              <img
                src={partnerAvatar}
                alt={partnerName}
                className="h-full w-full object-cover"
              />
            ) : (
              partnerInitial
            )}
          </div>
          {!isCompact && (
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">
                {partnerName}
              </p>
              <p className="text-[11px] font-medium text-white/65 truncate">
                Business Partner
              </p>
            </div>
          )}
        </div>

        {/* Main Navigation */}
        <nav
          aria-label="Business Partner Dashboard navigation"
          className="px-2.5 py-3.5 space-y-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={isCompact ? item.label : undefined}
                onClick={() => onSelectTab(item.id)}
                className={`group relative w-full flex items-center rounded-xl text-xs font-bold transition cursor-pointer ${isCompact ? "justify-center p-2.5" : "gap-3 px-3.5 py-2.5"
                  } ${isActive
                    ? "bg-brand text-white shadow-sm"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!isCompact && <span>{item.label}</span>}

                {isCompact && (
                  <span className="pointer-events-none absolute left-full ml-2.5 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 z-50">
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Actions */}
      <div className="px-2.5 py-3.5 border-t border-white/10 space-y-1">
        <button
          type="button"
          title={isCompact ? "View Public Profile" : undefined}
          onClick={onViewPublicProfile}
          className={`group relative w-full flex items-center rounded-xl text-xs font-semibold text-white/85 hover:bg-white/10 hover:text-white transition cursor-pointer ${isCompact ? "justify-center p-2.5" : "justify-between gap-2 px-3.5 py-2.5"
            }`}
        >
          <span className="flex items-center gap-2.5">
            <LuStore className="w-4 h-4 text-brand shrink-0" />
            {!isCompact && <span>View Public Profile</span>}
          </span>
          {!isCompact && (
            <LuExternalLink className="w-3.5 h-3.5 text-white/55 shrink-0" />
          )}

          {isCompact && (
            <span className="pointer-events-none absolute left-full ml-2.5 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 z-50">
              View Public Profile
            </span>
          )}
        </button>

        <button
          type="button"
          disabled={isLoggingOut}
          title={isCompact ? "Logout" : undefined}
          onClick={onLogoutClick}
          className={`group relative w-full flex items-center rounded-xl text-xs font-semibold text-rose-200 hover:bg-rose-500/15 hover:text-white transition cursor-pointer disabled:opacity-60 ${isCompact ? "justify-center p-2.5" : "gap-2.5 px-3.5 py-2.5"
            }`}
        >
          <LuLogOut className="w-4 h-4 shrink-0" />
          {!isCompact && <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>}

          {isCompact && (
            <span className="pointer-events-none absolute left-full ml-2.5 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 z-50">
              Logout
            </span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-[width] duration-200 ease-in-out ${collapsed ? "w-[76px]" : "w-[244px]"
          }`}
      >
        {renderNavContent(collapsed)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-[250px] max-w-[80vw] h-full shadow-xl">
            {renderNavContent(false)}
          </aside>
        </div>
      )}
    </>
  );
};

export default PartnerSidebar;
