import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import {
  LuLayoutDashboard,
  LuLogOut,
  LuMenu,
  LuShieldCheck,
  LuStore,
  LuUsers,
  LuX,
} from "react-icons/lu";
import { useAdminLogoutMutation } from "../store/apiSlice";
import { clearAuth } from "../store/authSlice";
import { BRAND } from "../config/brand";
import RasaRouteLogo from "../assets/images/rasaroute-logo.png";
import LogoutConfirmModal from "../components/LogoutConfirmModal";

const ADMIN_NAV_ITEMS = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LuLayoutDashboard },
  { to: "/admin/food-partners", label: "Food Partners", icon: LuStore },
  { to: "/admin/users", label: "Users", icon: LuUsers },
];

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [adminLogout, { isLoading: isLoggingOut }] = useAdminLogoutMutation();

  const adminName = user?.fullName || "RasaRoute Admin";
  const adminEmail = user?.email || "";
  const adminInitial = adminName.charAt(0).toUpperCase() || "A";

  const handleLogout = async () => {
    try {
      await adminLogout().unwrap();
    } catch {
      // clear local state even if cookie already expired
    } finally {
      dispatch(clearAuth());
      toast.success("Logged out successfully");
      setLogoutModalOpen(false);
      navigate("/admin/login", { replace: true });
    }
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${isActive
      ? "bg-[#E08A2B] text-white shadow-xs"
      : "text-white/80 hover:bg-white/10 hover:text-white"
    }`;

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between px-2 pt-1 pb-5 border-b border-white/10">
          <div className="space-y-1.5">
            <img
              src={RasaRouteLogo}
              alt={BRAND.name}
              className="h-9 w-auto object-contain brightness-0 invert"
            />
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FBF1DC]/85">
              <LuShieldCheck className="w-3.5 h-3.5 text-[#E08A2B]" />
              <span>Admin Console</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <LuX className="w-5 h-5" />
          </button>
        </div>

        <nav className="mt-5 space-y-1.5" aria-label="Admin navigation">
          {ADMIN_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={navLinkClass}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="pt-4 border-t border-white/10 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="h-9 w-9 rounded-full bg-[#E08A2B] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
            {adminInitial}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">{adminName}</p>
            {adminEmail && (
              <p className="text-[11px] text-white/65 truncate">{adminEmail}</p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setSidebarOpen(false);
            setLogoutModalOpen(true);
          }}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-white/85 hover:bg-red-500/20 hover:text-red-200 transition-colors cursor-pointer"
        >
          <LuLogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FDF8EE] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-[#26265A] text-white sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/45 backdrop-blur-[1px] flex"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-64 max-w-[80vw] h-full bg-[#26265A] text-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E8DFCE] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-lg border border-[#E8DFCE] text-navy hover:bg-[#FBF1DC] cursor-pointer"
            >
              <LuMenu className="w-5 h-5" />
            </button>
            <span className="text-sm font-bold text-navy truncate">
              {BRAND.name} Administration
            </span>
          </div>

          <span className="text-xs font-semibold text-[#B35E08] bg-[#FBF1DC] border border-[#E8DFCE] px-2.5 py-1 rounded-full shrink-0">
            Admin
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        isLoading={isLoggingOut}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleLogout}
      />
    </div>
  );
};

export default AdminLayout;
