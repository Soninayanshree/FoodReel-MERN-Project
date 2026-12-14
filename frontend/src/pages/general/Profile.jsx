import React from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  LuMapPin,
  LuPhone,
  LuMail,
  LuPlay,
  LuHeart,
  LuBookmark,
  LuStore,
  LuArrowLeft,
} from "react-icons/lu";
import { useGetPartnerProfileQuery } from "../../store/apiSlice";

const Profile = () => {
  const { id } = useParams();
  const location = useLocation();
  const { role } = useSelector((state) => state.auth);
  const isPartnerReturn = role === "partner" || location.state?.from === "dashboard";
  const backTo = isPartnerReturn ? "/dashboard" : "/reels";
  const backLabel = isPartnerReturn ? "Back to Dashboard" : "Back to Food Reels";

  const { data: profile, isLoading, error } = useGetPartnerProfileQuery(id, {
    skip: !id,
  });

  const videos = profile?.foodItems || [];
  const totalLikes = videos.reduce((sum, v) => sum + (v.likeCount || 0), 0);
  const initial = profile?.name?.charAt(0)?.toUpperCase() || "R";
  const isUnauthorized = error?.status === 401;

  return (
    <div className="min-h-[calc(100dvh-72px)] bg-cream pt-8 pb-16 md:pt-12 md:pb-20">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back link */}
        <div className="mb-5">
          <Link
            to={backTo}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-navy/75 hover:text-brand-deep transition"
          >
            <LuArrowLeft className="w-4 h-4" />
            <span>{backLabel}</span>
          </Link>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="h-9 w-9 rounded-full border-4 border-brand/30 border-t-brand animate-spin" />
            <p className="text-sm font-semibold text-muted-text">
              Loading restaurant profile...
            </p>
          </div>
        )}

        {/* Unauthorized State */}
        {!isLoading && isUnauthorized && (
          <div className="max-w-md mx-auto bg-white rounded-2xl border border-[var(--color-border)] p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cream text-brand-deep mb-4">
              <LuStore className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-extrabold text-navy">
              Sign in to view restaurant profile
            </h2>
            <p className="mt-1.5 text-sm text-muted-text">
              Login with your Food Lover account to view restaurant contact details and reels.
            </p>
            <Link
              to="/auth"
              className="mt-5 inline-block px-6 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-sm transition"
            >
              Login / Register
            </Link>
          </div>
        )}

        {/* Not Found / Error */}
        {!isLoading && error && !isUnauthorized && (
          <div className="max-w-md mx-auto bg-white rounded-2xl border border-[var(--color-border)] p-8 text-center shadow-sm">
            <h2 className="text-lg font-extrabold text-navy">
              Restaurant not found
            </h2>
            <p className="mt-1.5 text-sm text-muted-text">
              {error?.data?.message || "We couldn't find this food partner."}
            </p>
            <Link
              to="/reels"
              className="mt-5 inline-block px-6 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-sm transition"
            >
              Explore Reels
            </Link>
          </div>
        )}

        {/* Profile Content */}
        {!isLoading && !error && profile && (
          <>
            {/* Partner Profile Card */}
            <div className="bg-white border border-[var(--color-border)] rounded-2xl p-6 sm:p-8 shadow-sm mb-8">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                
                {/* Left: Avatar + Name + Contact Details */}
                <div className="flex items-start sm:items-center gap-4 sm:gap-5">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-[3px] border-brand bg-cream flex items-center justify-center text-2xl sm:text-3xl font-extrabold text-brand-deep shrink-0 overflow-hidden">
                    {profile.profileImage ? (
                      <img
                        src={profile.profileImage}
                        alt={profile.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      initial
                    )}
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cream text-brand-deep text-[11px] font-bold">
                      <LuStore className="w-3 h-3" />
                      Food Partner · 0% Commission
                    </span>

                    <h1 className="text-xl sm:text-2xl font-extrabold text-navy truncate">
                      {profile.name}
                    </h1>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-muted-text">
                      {profile.address && (
                        <span className="inline-flex items-center gap-1">
                          <LuMapPin className="w-3.5 h-3.5 text-brand-deep shrink-0" />
                          <span>{profile.address}</span>
                        </span>
                      )}
                      {profile.contact && (
                        <span className="inline-flex items-center gap-1">
                          <LuPhone className="w-3.5 h-3.5 text-brand-deep shrink-0" />
                          <span>{profile.contact}</span>
                        </span>
                      )}
                      {profile.email && (
                        <span className="inline-flex items-center gap-1">
                          <LuMail className="w-3.5 h-3.5 text-brand-deep shrink-0" />
                          <span>{profile.email}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Stats + Direct Actions */}
                <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-[var(--color-border)]">
                  <div className="flex items-center gap-6 px-4 py-2.5 rounded-xl bg-cream-light border border-[var(--color-border)]">
                    <div className="text-center">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-text">
                        Total Reels
                      </p>
                      <p className="text-lg font-extrabold text-navy">
                        {videos.length}
                      </p>
                    </div>
                    <div className="h-8 w-px bg-[var(--color-border)]" />
                    <div className="text-center">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-text">
                        Total Likes
                      </p>
                      <p className="text-lg font-extrabold text-navy">
                        {totalLikes}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {profile.contact && (
                      <a
                        href={`tel:${profile.contact}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-xs shadow-sm transition"
                      >
                        <LuPhone className="w-3.5 h-3.5" />
                        <span>Call Now</span>
                      </a>
                    )}
                    {profile.address && (
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          `${profile.name} ${profile.address}`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-cream border border-[var(--color-border)] text-navy font-bold text-xs transition"
                      >
                        <LuMapPin className="w-3.5 h-3.5 text-brand-deep" />
                        <span>Directions</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Section Header */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <span className="w-1 h-5 bg-brand rounded-full inline-block" />
                <h2 className="text-lg sm:text-xl font-extrabold text-navy">
                  Dishes &amp; Reels ({videos.length})
                </h2>
              </div>
            </div>

            {/* Reels Grid */}
            {videos.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[var(--color-border)] p-8 text-center text-sm text-muted-text">
                This restaurant hasn&apos;t uploaded any food reels yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {videos.map((v) => (
                  <div
                    key={v._id || v.id}
                    className="bg-white rounded-2xl overflow-hidden border border-[var(--color-border)] shadow-sm hover:shadow-md transition flex flex-col"
                  >
                    <div className="relative h-52 sm:h-56 bg-black overflow-hidden group">
                      <video
                        src={v.video}
                        muted
                        playsInline
                        loop
                        preload="metadata"
                        onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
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

export default Profile;
