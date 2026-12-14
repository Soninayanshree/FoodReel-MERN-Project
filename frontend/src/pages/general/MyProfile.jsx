import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "sonner";
import {
  LuUser,
  LuStore,
  LuMail,
  LuPhone,
  LuMapPin,
  LuCalendar,
  LuBookmark,
  LuClapperboard,
  LuPlay,
  LuLogOut,
} from "react-icons/lu";
import {
  useGetCurrentUserQuery,
  useGetCurrentFoodPartnerQuery,
  useUserLogoutMutation,
  usePartnerLogoutMutation,
} from "../../store/apiSlice";
import { clearAuth } from "../../store/authSlice";

const MyProfile = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);

  const isUser = role === "user";
  const isPartner = role === "partner";

  const {
    data: userProfile,
    isLoading: isUserLoading,
    error: userError,
  } = useGetCurrentUserQuery(undefined, { skip: !isUser });

  const {
    data: partnerProfile,
    isLoading: isPartnerLoading,
    error: partnerError,
  } = useGetCurrentFoodPartnerQuery(undefined, { skip: !isPartner });

  const [userLogout] = useUserLogoutMutation();
  const [partnerLogout] = usePartnerLogoutMutation();

  const isLoading = isUserLoading || isPartnerLoading;
  const activeError = isUser ? userError : isPartner ? partnerError : null;
  const profile = isUser ? userProfile : isPartner ? partnerProfile : null;
  const isUnauthorized = !role || activeError?.status === 401;

  const displayName = isUser ? profile?.fullName : profile?.name;
  const initial = displayName?.charAt(0)?.toUpperCase() || "R";

  const handleLogout = async () => {
    try {
      if (isPartner) {
        await partnerLogout().unwrap();
      } else {
        await userLogout().unwrap();
      }
    } catch {
      // ignore if cookie already expired
    } finally {
      dispatch(clearAuth());
      toast.success("Logged out successfully");
      navigate("/");
    }
  };

  return (
    <div className="min-h-[calc(100dvh-72px)] bg-cream pt-8 pb-16 md:pt-12 md:pb-20">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="h-9 w-9 rounded-full border-4 border-brand/30 border-t-brand animate-spin" />
            <p className="text-sm font-semibold text-muted-text">
              Loading your profile...
            </p>
          </div>
        )}

        {/* Not Signed In */}
        {!isLoading && isUnauthorized && (
          <div className="max-w-md mx-auto bg-white rounded-2xl border border-[var(--color-border)] p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cream text-brand-deep mb-4">
              <LuUser className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-extrabold text-navy">
              Sign in to view your profile
            </h2>
            <p className="mt-1.5 text-sm text-muted-text">
              Login as a Food Lover or Food Partner to access your account details.
            </p>
            <Link
              to="/auth"
              className="mt-5 inline-block px-6 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-sm transition"
            >
              Login / Register
            </Link>
          </div>
        )}

        {/* Generic Error */}
        {!isLoading && !isUnauthorized && activeError && (
          <div className="max-w-md mx-auto bg-white rounded-2xl border border-red-200 p-6 text-center text-sm text-red-700 font-medium">
            {activeError?.data?.message || "Failed to load profile."}
          </div>
        )}

        {/* Authenticated Profile Card */}
        {!isLoading && !isUnauthorized && !activeError && profile && (
          <div className="max-w-3xl mx-auto bg-white border border-[var(--color-border)] rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-[var(--color-border)]">
              <div className="flex items-center gap-4 sm:gap-5">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-[3px] border-brand bg-cream flex items-center justify-center text-2xl sm:text-3xl font-extrabold text-brand-deep shrink-0">
                  {initial}
                </div>

                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cream text-brand-deep text-[11px] font-bold mb-1.5">
                    {isPartner ? (
                      <>
                        <LuStore className="w-3 h-3" />
                        <span>Food Partner</span>
                      </>
                    ) : (
                      <>
                        <LuUser className="w-3 h-3" />
                        <span>Food Lover</span>
                      </>
                    )}
                  </span>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-navy truncate">
                    {displayName}
                  </h1>
                  <p className="text-xs sm:text-sm text-muted-text truncate">
                    {profile.email}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--color-border)] bg-cream-light hover:bg-cream text-navy font-bold text-xs transition cursor-pointer"
              >
                <LuLogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>

            {/* Profile Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6">
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-cream-light border border-[var(--color-border)]">
                <LuMail className="w-4 h-4 text-brand-deep mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-text">
                    Email
                  </p>
                  <p className="text-sm font-semibold text-navy break-all mt-0.5">
                    {profile.email}
                  </p>
                </div>
              </div>

              {isUser && profile.createdAt && (
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-cream-light border border-[var(--color-border)]">
                  <LuCalendar className="w-4 h-4 text-brand-deep mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-text">
                      Member Since
                    </p>
                    <p className="text-sm font-semibold text-navy mt-0.5">
                      {new Date(profile.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )}

              {isPartner && profile.contact && (
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-cream-light border border-[var(--color-border)]">
                  <LuPhone className="w-4 h-4 text-brand-deep mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-text">
                      Contact Number
                    </p>
                    <p className="text-sm font-semibold text-navy mt-0.5">
                      {profile.contact}
                    </p>
                  </div>
                </div>
              )}

              {isPartner && profile.address && (
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-cream-light border border-[var(--color-border)] sm:col-span-2">
                  <LuMapPin className="w-4 h-4 text-brand-deep mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-text">
                      Restaurant Address
                    </p>
                    <p className="text-sm font-semibold text-navy mt-0.5">
                      {profile.address}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Role Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--color-border)]">
              {isUser ? (
                <>
                  <Link
                    to="/saved"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm transition"
                  >
                    <LuBookmark className="w-4 h-4" />
                    <span>View Saved Reels</span>
                  </Link>
                  <Link
                    to="/reels"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-cream border border-[var(--color-border)] text-navy font-bold text-xs sm:text-sm transition"
                  >
                    <LuPlay className="w-4 h-4 text-brand-deep" />
                    <span>Explore Reels</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/create-food"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm transition"
                  >
                    <LuClapperboard className="w-4 h-4" />
                    <span>Create Food Reel</span>
                  </Link>
                  <Link
                    to="/my-reels"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-cream border border-[var(--color-border)] text-navy font-bold text-xs sm:text-sm transition"
                  >
                    <LuClapperboard className="w-4 h-4 text-brand-deep" />
                    <span>Manage My Reels</span>
                  </Link>
                  <Link
                    to="/reels"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-cream border border-[var(--color-border)] text-navy font-bold text-xs sm:text-sm transition"
                  >
                    <LuPlay className="w-4 h-4 text-brand-deep" />
                    <span>Explore Reels</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyProfile;
