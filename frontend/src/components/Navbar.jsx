import { useState, useRef, useEffect } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "sonner";
import { LuUser, LuLogOut, LuChevronDown } from "react-icons/lu";
import {
  useGetCurrentFoodPartnerQuery,
  useGetCurrentUserQuery,
  useUserLogoutMutation,
  usePartnerLogoutMutation,
} from "../store/apiSlice";
import { clearAuth } from "../store/authSlice";
import RasaRouteLogo from "../assets/images/rasaroute-logo.png";
import LogoutConfirmModal from "./LogoutConfirmModal";
import SearchBar from "./SearchBar";
import { ROLES } from "../constants/roles.constant";

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const profileRef = useRef(null);
  // const [searchQuery, setSearchQuery] = useState("");

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { role, user } = useSelector((state) => state.auth);
  const { data: userProfile } = useGetCurrentUserQuery(undefined, {
    skip: role !== ROLES.USER,
  });
  const { data: partnerProfile } = useGetCurrentFoodPartnerQuery(undefined, {
    skip: role !== ROLES.FOOD_PARTNER,
  });
  const [userLogout, { isLoading: isUserLoggingOut }] = useUserLogoutMutation();
  const [partnerLogout, { isLoading: isPartnerLoggingOut }] =
    usePartnerLogoutMutation();
  const isLoggingOut = isUserLoggingOut || isPartnerLoggingOut;

  const closeMobileMenu = () => setMobileMenuOpen(false);
  const closeProfileMenu = () => setProfileMenuOpen(false);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const userInitial =
    partnerProfile?.name?.charAt(0)?.toUpperCase() ||
    userProfile?.fullName?.charAt(0)?.toUpperCase() ||
    user?.fullName?.charAt(0)?.toUpperCase() ||
    user?.name?.charAt(0)?.toUpperCase() ||
    "";
  const profileImage =
    partnerProfile?.profileImage ||
    userProfile?.profileImage ||
    user?.profileImage ||
    "";

  const openLogoutModal = () => {
    closeProfileMenu();
    closeMobileMenu();
    setLogoutModalOpen(true);
  };

  const handleLogout = async () => {
    try {
      if (role === ROLES.FOOD_PARTNER) {
        await partnerLogout().unwrap();
      } else {
        await userLogout().unwrap();
      }
    } catch {
      // clear local state even if cookie already expired
    } finally {
      dispatch(clearAuth());
      toast.success("Logged out successfully");
      setLogoutModalOpen(false);
      navigate("/");
    }
  };

  // const handleSearchSubmit = (e) => {
  //   e.preventDefault();

  //   const query = searchQuery.trim();

  //   navigate(
  //     query ? `/reels?q=${encodeURIComponent(query)}` : "/reels"
  //   );

  //   closeMobileMenu();
  // };

  const navLinkClass = ({ isActive }) =>
    `relative py-2 text-sm font-semibold transition-colors duration-200 ${isActive
      ? "text-brand"
      : "text-navy hover:text-brand"
    }`;

  // const SearchBar = ({ mobile = false }) => (
  //   <form
  //     onSubmit={handleSearchSubmit}
  //     className={`relative w-full ${mobile ? "" : "max-w-sm"}`}
  //   >
  //     <svg
  //       className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/50"
  //       fill="none"
  //       viewBox="0 0 24 24"
  //       stroke="currentColor"
  //     >
  //       <path
  //         strokeLinecap="round"
  //         strokeLinejoin="round"
  //         strokeWidth={2}
  //         d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
  //       />
  //     </svg>

  //     <input
  //       type="search"
  //       value={searchQuery}
  //       onChange={(e) => setSearchQuery(e.target.value)}
  //       placeholder="Search food, restaurants..."
  //       className="w-full rounded-full border border-[#E8DFCE] bg-white py-2.5 pl-11 pr-4 text-sm text-navy placeholder:text-navy/50 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
  //     />
  //   </form>
  // );

  const mobileNavLinkClass = ({ isActive }) =>
    `rounded-lg px-4 py-3 text-sm font-semibold transition ${isActive
      ? "bg-cream text-brand"
      : "text-navy hover:bg-cream/70"
    }`;

  return (
    <header className="w-full border-b border-[#E8DFCE] bg-cream-light/95 shadow-sm backdrop-blur-md">

      {/* Main Navbar */}
      <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link
          to="/"
          onClick={closeMobileMenu}
          className="flex shrink-0 items-center"
          aria-label="RasaRoute Home"
        >
          <img
            src={RasaRouteLogo}
            alt="RasaRoute"
            className="h-11 w-auto max-w-[170px] object-contain sm:h-12 sm:max-w-[190px]"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden shrink-0 items-center gap-7 lg:flex"
          aria-label="Main navigation"
        >
          {role === ROLES.FOOD_PARTNER ? (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                Overview
              </NavLink>

              <NavLink to="/my-reels" className={navLinkClass}>
                My Reels
              </NavLink>

              <NavLink to="/create-food" className={navLinkClass}>
                Create Reel
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>

              <NavLink to="/reels" className={navLinkClass}>
                Reels
              </NavLink>

              {role === ROLES.USER && (
                <NavLink to="/saved" className={navLinkClass}>
                  My Collections
                </NavLink>
              )}

              {!role && (
                <NavLink to="/contact" className={navLinkClass}>
                  Contact Us
                </NavLink>
              )}
            </>
          )}
        </nav>


        {/* Desktop Search */}
        <div className="hidden min-w-0 flex-1 justify-center px-2 lg:flex">
          <SearchBar />
        </div>

        {/* Desktop Authentication / Profile Dropdown */}
        <div className="hidden shrink-0 items-center lg:flex" ref={profileRef}>
          {role ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-expanded={profileMenuOpen}
                aria-label="Account menu"
                className="flex items-center gap-1.5 rounded-full p-1 pr-2 hover:bg-cream transition cursor-pointer"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-white text-xs font-extrabold shadow-xs overflow-hidden">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt={partnerProfile?.name || user?.fullName || user?.name || "Profile"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    userInitial || <LuUser className="w-4 h-4" />
                  )}
                </span>
                <LuChevronDown
                  className={`w-4 h-4 text-navy/70 transition-transform ${profileMenuOpen ? "rotate-180" : ""
                    }`}
                />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white border border-[var(--color-border)] shadow-xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-[var(--color-border)]">
                    <p className="text-xs font-extrabold text-navy truncate">
                      {user?.fullName || user?.name || "My Account"}
                    </p>
                    <p className="text-[11px] font-semibold text-brand-deep">
                      {role === ROLES.FOOD_PARTNER ? "Food Partner" : "Food Lover"}
                    </p>
                  </div>

                  <Link
                    to="/profile"
                    onClick={closeProfileMenu}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-navy hover:bg-cream-light transition"
                  >
                    <LuUser className="w-4 h-4 text-brand-deep" />
                    <span>View Profile</span>
                  </Link>

                  <button
                    type="button"
                    onClick={openLogoutModal}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 transition cursor-pointer text-left"
                  >
                    <LuLogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/auth"
              className="whitespace-nowrap rounded-tl-full rounded-bl-full  bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-hover hover:shadow-md active:scale-95"
            >
              Get Started
            </Link>
          )}
        </div>

        {/* Mobile / Tablet Controls */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">

          {role ? (
            <Link
              to="/profile"
              aria-label="View Profile"
              className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full bg-navy text-white text-xs font-extrabold overflow-hidden"
            >
              {profileImage ? (
                <img
                  src={profileImage}
                  alt={partnerProfile?.name || user?.fullName || user?.name || "Profile"}
                  className="h-full w-full object-cover"
                />
              ) : (
                userInitial || <LuUser className="w-4 h-4" />
              )}
            </Link>
          ) : (
            <Link
              to="/auth"
              className="hidden rounded-tl-full rounded-bl-full bg-brand px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-hover sm:inline-flex"
            >
              Get Started
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-navy transition hover:bg-cream"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? (
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Dropdown */}
      {mobileMenuOpen && (
        <div className="absolute left-0 top-full w-full border-t border-[#E8DFCE] bg-cream-light px-4 py-5 shadow-lg sm:px-6 lg:hidden">

          <div className="mx-auto flex max-w-7xl flex-col gap-4">

            {/* Mobile Search */}
            <SearchBar mobile onSelectReel={closeMobileMenu} />


            {/* Navigation Links */}
            <nav
              className="flex flex-col gap-1"
              aria-label="Mobile navigation"
            >
              {role === ROLES.FOOD_PARTNER ? (
                <>
                  <NavLink
                    to="/dashboard"
                    onClick={closeMobileMenu}
                    className={mobileNavLinkClass}
                  >
                    Overview
                  </NavLink>

                  <NavLink
                    to="/my-reels"
                    onClick={closeMobileMenu}
                    className={mobileNavLinkClass}
                  >
                    My Reels
                  </NavLink>

                  <NavLink
                    to="/create-food"
                    onClick={closeMobileMenu}
                    className={mobileNavLinkClass}
                  >
                    Create Reel
                  </NavLink>
                </>
              ) : (
                <>
                  <NavLink
                    to="/"
                    end
                    onClick={closeMobileMenu}
                    className={mobileNavLinkClass}
                  >
                    Home
                  </NavLink>

                  <NavLink
                    to="/reels"
                    onClick={closeMobileMenu}
                    className={mobileNavLinkClass}
                  >
                    Reels
                  </NavLink>

                  {role === ROLES.USER && (
                    <NavLink
                      to="/saved"
                      onClick={closeMobileMenu}
                      className={mobileNavLinkClass}
                    >
                      My Collections
                    </NavLink>
                  )}

                  {!role && (
                    <NavLink
                      to="/contact"
                      onClick={closeMobileMenu}
                      className={mobileNavLinkClass}
                    >
                      Contact Us
                    </NavLink>
                  )}
                </>
              )}

              {role && (
                <NavLink
                  to="/profile"
                  onClick={closeMobileMenu}
                  className={mobileNavLinkClass}
                >
                  Profile
                </NavLink>
              )}
            </nav>


            {/* Authentication */}
            <div className="flex flex-col gap-2 border-t border-[var(--color-border)] pt-4">
              {role ? (
                <button
                  type="button"
                  onClick={openLogoutModal}
                  className="w-full rounded-full bg-brand py-3 text-center text-sm font-bold text-white transition hover:bg-brand-hover cursor-pointer"
                >
                  Logout
                </button>
              ) : (
                <Link
                  to="/auth"
                  onClick={closeMobileMenu}
                  className="w-full rounded-full bg-brand py-3 text-center text-sm font-bold text-white transition hover:bg-brand-hover"
                >
                  Get Started
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        isLoading={isLoggingOut}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleLogout}
      />
    </header>
  );
};

export default Navbar;
