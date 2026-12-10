
import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "sonner";
import {
  useUserLogoutMutation,
  usePartnerLogoutMutation,
} from "../store/apiSlice";
import { clearAuth } from "../store/authSlice";
import RasaRouteLogo from "../assets/images/rasaroute-logo.png";

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // const [searchQuery, setSearchQuery] = useState("");

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);
  const [userLogout] = useUserLogoutMutation();
  const [partnerLogout] = usePartnerLogoutMutation();

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const handleLogout = async () => {
    try {
      if (role === "partner") {
        await partnerLogout().unwrap();
      } else {
        await userLogout().unwrap();
      }
    } catch {
      // clear local state even if cookie already expired
    } finally {
      dispatch(clearAuth());
      toast.success("Logged out successfully");
      closeMobileMenu();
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

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E8DFCE] bg-cream-light/95 shadow-sm backdrop-blur-md">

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
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/reels" className={navLinkClass}>
            Reels
          </NavLink>

          {role === "user" && (
            <NavLink to="/saved" className={navLinkClass}>
              Saved Reels
            </NavLink>
          )}

          {role === "partner" && (
            <NavLink to="/create-food" className={navLinkClass}>
              Create Food
            </NavLink>
          )}

          {role && (
            <NavLink to="/profile" className={navLinkClass}>
              Profile
            </NavLink>
          )}
        </nav>

        {/* Desktop Search */}
        {/* <div className="hidden min-w-0 flex-1 justify-center px-2 lg:flex">
          <SearchBar />
        </div> */}

        {/* Desktop Authentication */}
        <div className="hidden shrink-0 items-center lg:flex">
          {role ? (
            <button
              type="button"
              onClick={handleLogout}
              className="whitespace-nowrap rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-hover hover:shadow-md active:scale-95 cursor-pointer"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/auth"
              className="whitespace-nowrap rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-hover hover:shadow-md active:scale-95"
            >
              Get Started
            </Link>
          )}
        </div>

        {/* Mobile / Tablet Controls */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">

          {role ? (
            <button
              type="button"
              onClick={handleLogout}
              className="hidden rounded-full bg-brand px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-hover sm:inline-flex cursor-pointer"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/auth"
              className="hidden rounded-full bg-brand px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-hover sm:inline-flex"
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
            {/* <SearchBar mobile /> */}

            {/* Navigation Links */}
            <nav
              className="flex flex-col gap-1"
              aria-label="Mobile navigation"
            >
              <NavLink
                to="/"
                end
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-3 text-sm font-semibold transition ${isActive
                    ? "bg-cream text-brand"
                    : "text-navy hover:bg-cream/70"
                  }`
                }
              >
                Home
              </NavLink>

              <NavLink
                to="/reels"
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-3 text-sm font-semibold transition ${isActive
                    ? "bg-cream text-brand"
                    : "text-navy hover:bg-cream/70"
                  }`
                }
              >
                Reels
              </NavLink>

              {role === "user" && (
                <NavLink
                  to="/saved"
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    `rounded-lg px-4 py-3 text-sm font-semibold transition ${isActive
                      ? "bg-cream text-brand"
                      : "text-navy hover:bg-cream/70"
                    }`
                  }
                >
                  Saved Reels
                </NavLink>
              )}

              {role === "partner" && (
                <NavLink
                  to="/create-food"
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    `rounded-lg px-4 py-3 text-sm font-semibold transition ${isActive
                      ? "bg-cream text-brand"
                      : "text-navy hover:bg-cream/70"
                    }`
                  }
                >
                  Create Food
                </NavLink>
              )}

              {role && (
                <NavLink
                  to="/profile"
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    `rounded-lg px-4 py-3 text-sm font-semibold transition ${isActive
                      ? "bg-cream text-brand"
                      : "text-navy hover:bg-cream/70"
                    }`
                  }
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
                  onClick={handleLogout}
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
    </header>
  );
};

export default Navbar;
