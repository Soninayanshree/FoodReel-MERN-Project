import React from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import {
  LuArrowLeft,
  LuBookmark,
  LuHeart,
  LuMail,
  LuMapPin,
  LuPhone,
  LuPlay,
  LuStore,
  LuUserCheck,
  LuUserPlus,
} from "react-icons/lu";
import {
  useFollowPartnerMutation,
  useGetPartnerProfileQuery,
  useUnfollowPartnerMutation,
} from "../../store/apiSlice";
import Button from "../../components/common/Button";
import { ROLES } from "../../constants/roles.constant";

const StatusCard = ({ icon: Icon, title, message, ctaTo, ctaLabel }) => (
  <div className="max-w-md mx-auto bg-white rounded-2xl border border-[var(--color-border)] p-8 text-center shadow-sm">
    {Icon && (
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cream text-brand-deep mb-4">
        <Icon className="w-6 h-6" />
      </div>
    )}
    <h2 className="text-lg font-extrabold text-navy">{title}</h2>
    <p className="mt-1.5 text-sm text-muted-text">{message}</p>
    {ctaTo && (
      <Button
        to={ctaTo}
        variant="primary"
        size="md"
        className="mt-5 px-6 text-sm shadow-none"
      >
        {ctaLabel}
      </Button>
    )}
  </div>
);

const FoodPartnerPublicProfile = () => {
  const { id } = useParams();
  const location = useLocation();
  const { role } = useSelector((state) => state.auth);

  const { data: profile, isLoading, error } = useGetPartnerProfileQuery(id, {
    skip: !id,
  });
  const [followPartner, { isLoading: isFollowingPartner }] = useFollowPartnerMutation();
  const [unfollowPartner, { isLoading: isUnfollowingPartner }] = useUnfollowPartnerMutation();

  const isPartnerReturn = role === ROLES.FOOD_PARTNER || location.state?.from === "dashboard";
  const initial = profile?.name?.charAt(0)?.toUpperCase() || "R";
  const isUnauthorized = error?.status === 401;
  const videos = profile?.foodItems || [];
  const totalLikes = videos.reduce((sum, v) => sum + (v.likeCount || 0), 0);
  const followersCount = profile?.followersCount ?? 0;
  const isFollowing = Boolean(profile?.isFollowing);
  const isUpdatingFollow = isFollowingPartner || isUnfollowingPartner;

  const handleFollowToggle = async () => {
    if (!id || role !== ROLES.USER || isUpdatingFollow) return;

    try {
      const action = isFollowing ? unfollowPartner : followPartner;
      const res = await action(id).unwrap();
      toast.success(
        res?.message ||
        (isFollowing
          ? "Food partner unfollowed successfully"
          : "Food partner followed successfully")
      );
    } catch (err) {
      toast.error(
        err?.data?.message || "Could not update follow status. Please try again."
      );
    }
  };

  return (
    <div className="min-h-[calc(100dvh-72px)] bg-cream pt-8 pb-16 md:pt-12 md:pb-20">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-5">
          <Link
            to={isPartnerReturn ? "/dashboard" : "/reels"}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-navy/75 hover:text-brand-deep transition"
          >
            <LuArrowLeft className="w-4 h-4" />
            <span>{isPartnerReturn ? "Back to Dashboard" : "Back to Food Reels"}</span>
          </Link>
        </div>

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="h-9 w-9 rounded-full border-4 border-brand/30 border-t-brand animate-spin" />
            <p className="text-sm font-semibold text-muted-text">
              Loading restaurant profile...
            </p>
          </div>
        )}

        {!isLoading && isUnauthorized && (
          <StatusCard
            icon={LuStore}
            title="Sign in to view partner profile"
            message="Login with your Food Lover account to view contact details and reels."
            ctaTo="/auth"
            ctaLabel="Login / Register"
          />
        )}

        {!isLoading && !isUnauthorized && error && (
          <StatusCard
            title="Profile not found"
            message={error?.data?.message || "We couldn't load this profile."}
            ctaTo="/reels"
            ctaLabel="Explore Reels"
          />
        )}

        {!isLoading && !isUnauthorized && !error && profile && (
          <>
            <div className="bg-white border border-[var(--color-border)] rounded-tl-4xl rounded-br-4xl p-6 sm:p-8 shadow-sm mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-start sm:items-center gap-4 sm:gap-5">
                <div className="w-16 h-16 sm:w-20 sm:h-20 text-2xl sm:text-3xl rounded-full border-[3px] border-brand bg-cream flex items-center justify-center font-extrabold text-brand-deep shrink-0 overflow-hidden">
                  {profile.profileImage ? (
                    <img
                      src={profile.profileImage}
                      alt={profile.businessName || profile.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    initial
                  )}
                </div>

                <div className="min-w-0 space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-tl-full rounded-bl-full bg-cream  text-brand-deep text-[11px] font-bold">
                    <LuStore className="w-4 h-4" /> Food Partner
                  </span>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-navy truncate">
                    {profile.businessName || profile.name}
                  </h1>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-muted-text">
                    {profile.address && (
                      <span className="inline-flex items-center gap-1">
                        <LuMapPin className="w-3.5 h-3.5 text-brand-deep shrink-0" />
                        {profile.address}
                      </span>
                    )}
                    {profile.contact && (
                      <span className="inline-flex items-center gap-1">
                        <LuPhone className="w-3.5 h-3.5 text-brand-deep shrink-0" />
                        {profile.contact}
                      </span>
                    )}
                    {profile.email && (
                      <span className="inline-flex items-center gap-1">
                        <LuMail className="w-3.5 h-3.5 text-brand-deep shrink-0" />
                        {profile.email}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-[var(--color-border)]">


                <div className="grid grid-cols-3 items-center w-full sm:w-[354px] shrink-0 rounded-l-full bg-cream-light border border-[var(--color-border)] py-2.5">
                  {[
                    ["Total Reels", videos.length],
                    ["Total Likes", totalLikes],
                    ["Followers", followersCount],
                  ].map(([label, val], i) => (
                    <div
                      key={label}
                      className={`flex flex-col items-center justify-center min-w-0 px-1 sm:px-2 ${i > 0 ? "border-l border-[var(--color-border)]" : ""
                        }`}
                    >
                      <p className="text-[9px] sm:text-[11px] font-bold uppercase tracking-wide sm:tracking-wider text-muted-text whitespace-nowrap">
                        {label}
                      </p>
                      <p className="text-lg font-extrabold text-navy leading-tight">
                        {val}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {role === ROLES.USER && (
                    <Button
                      type="button"
                      variant={isFollowing ? "outline" : "primary"}
                      size="sm"
                      disabled={isUpdatingFollow}
                      onClick={handleFollowToggle}
                      className="py-2.5 gap-1.5"
                    >
                      {isFollowing ? (
                        <>
                          <LuUserCheck className="w-3.5 h-3.5 text-brand-deep" />
                          <span>{isUpdatingFollow ? "Updating..." : "Following"}</span>
                        </>
                      ) : (
                        <>
                          <LuUserPlus className="w-3.5 h-3.5" />
                          <span>{isUpdatingFollow ? "Updating..." : "Follow"}</span>
                        </>
                      )}
                    </Button>
                  )}
                  {/* {profile.contact && (
                    <Button
                      href={`tel:${profile.contact}`}
                      variant="primary"
                      size="sm"
                      className="py-2.5 gap-1.5"
                    >
                      <LuPhone className="w-3.5 h-3.5" /> Call Now
                    </Button>
                  )} */}
                  {profile.address && (
                    <Button
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        profile.address.includes("(Demo)")
                          ? profile.address.replace(/\(Demo\)/g, "").trim()
                          : `${profile.businessName || profile.name} ${profile.address}`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      variant="outline"
                      size="sm"
                      className="py-2.5 gap-1.5 shadow-none"
                    >
                      <LuMapPin className="w-3.5 h-3.5 text-brand-deep" /> Directions
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-5">
              <span className="w-1 h-5 bg-brand rounded-full inline-block" />
              <h2 className="text-lg sm:text-xl font-extrabold text-navy">
                Dishes &amp; Reels ({videos.length})
              </h2>
            </div>

            {videos.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[var(--color-border)] p-8 text-center text-sm text-muted-text">
                This partner hasn&apos;t uploaded any food reels yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {videos.map((v) => (
                  <div
                    key={v._id || v.id}
                    className="bg-white rounded-2xl overflow-hidden border border-[var(--color-border)] shadow-sm hover:shadow-md transition flex flex-col"
                  >
                    <div className="relative h-52 sm:h-56 bg-black overflow-hidden">
                      <video
                        src={v.video}
                        muted
                        playsInline
                        loop
                        preload="metadata"
                        onMouseEnter={(e) => e.currentTarget.play().catch(() => { })}
                        onMouseLeave={(e) => {
                          e.currentTarget.pause();
                          e.currentTarget.currentTime = 0;
                        }}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white pointer-events-none">
                        <LuPlay className="w-3.5 h-3.5 fill-current ml-0.5" />
                      </div>
                      <div className="absolute bottom-3 left-3 flex items-center gap-3 px-3 py-1 rounded-full bg-black/55 backdrop-blur-md text-white text-xs font-semibold">
                        <span className="inline-flex items-center gap-1">
                          <LuHeart className="w-3.5 h-3.5 text-red-400" />
                          {v.likeCount || 0}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <LuBookmark className="w-3.5 h-3.5 text-brand" />
                          {v.savesCount || 0}
                        </span>
                      </div>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        {v.name && (
                          <h3 className="text-base font-extrabold text-navy line-clamp-1">
                            {v.name}
                          </h3>
                        )}
                        <p className="text-xs sm:text-sm text-muted-text line-clamp-2 mt-1">
                          {v.description}
                        </p>
                      </div>
                      <Link
                        to="/reels"
                        className="pt-2 border-t border-[var(--color-border)] text-xs font-bold text-brand-deep hover:underline"
                      >
                        Watch in Feed →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default FoodPartnerPublicProfile;
