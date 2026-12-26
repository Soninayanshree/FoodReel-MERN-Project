import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  LuPlay,
  LuMapPin,
  LuHeart,
  LuUsers,
  LuStore,
  LuCheck,
  LuArrowRight,
} from "react-icons/lu";
import { BRAND } from "../../config/brand";
import { useGetFoodsQuery } from "../../store/apiSlice";
import HeroVisual from "./HeroVisual";
import { useLandingAnimations } from "./useLandingAnimations";

const FEATURES = [
  {
    title: "Short Food Reels",
    subtitle: "Discover in seconds",
    icon: LuPlay,
    iconBg: "bg-cream text-brand-deep",
  },
  {
    title: "Local Restaurants",
    subtitle: "Discover local kitchens",
    icon: LuMapPin,
    iconBg: "bg-cream text-brand-deep",
  },
  {
    title: "Like & Save",
    subtitle: "Your favourite bites",
    icon: LuHeart,
    iconBg: "bg-red-50 text-red-500",
  },
  {
    title: "Food Community",
    subtitle: "Be part of the crowd",
    icon: LuUsers,
    iconBg: "bg-cream text-brand-deep",
  },
];

const HOW_STEPS = [
  {
    step: 1,
    title: "Watch Reels",
    description: "Explore mouth-watering food videos",
    icon: LuPlay,
    iconColor: "text-brand-deep",
    to: "/reels",
  },
  {
    step: 2,
    title: "Like & Save",
    description: "Keep your favourite dishes",
    icon: LuHeart,
    iconColor: "text-red-500",
    to: "/saved",
  },
  {
    step: 3,
    title: "Find Restaurant",
    description: "Discover and visit local restaurants",
    icon: LuStore,
    iconColor: "text-brand-deep",
    to: "/reels",
  },
];

const LandingPage = () => {
  const { role } = useSelector((state) => state.auth);
  const { data: reels = [], isLoading } = useGetFoodsQuery();
  const pageRef = useRef(null);

  useLandingAnimations(pageRef);

  return (
    <div ref={pageRef} className="bg-white text-navy font-sans overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative bg-cream-light pt-6 pb-14 md:pt-8 md:pb-16 border-b border-[var(--color-border)] overflow-hidden">
        <div className="absolute right-0 top-1/4 w-[420px] h-[420px] bg-brand/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-14 items-center">
          {/* Hero Left: Tagline, Copy & CTAs */}
          <div>
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-tl-full rounded-bl-full  bg-cream/90 border border-brand/30 shadow-xs backdrop-blur-xs">
              <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                <span className="absolute inline-flex h-full w-full rounded-full bg-brand/35 animate-ping" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-brand" />
              </span>
              <span className="font-sanskrit text-sm font-bold text-brand-deep leading-none">
                रस
              </span>
              <span className="h-3 w-px bg-brand/35" aria-hidden="true" />
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-navy">
                RASA + ROUTE
              </span>
            </div>

            <h1 className="mt-6 font-display text-5xl sm:text-6xl lg:text-[4.25rem] font-bold text-navy leading-[1.15]">
              See the{" "}
              <span className="font-sanskrit font-bold tracking-normal">रस</span>
              .{" "}
              <span className="relative inline-block text-brand pb-2">
                Take the Route.
                <svg
                  className="absolute left-0 -bottom-0.5 w-full h-3 sm:h-3.5 text-brand/85 pointer-events-none"
                  viewBox="0 0 280 18"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 13C68 3 158 2 277 11"
                    stroke="currentColor"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-5 font-sans text-base sm:text-lg text-muted-text max-w-lg leading-[1.65] font-medium">
              Discover local dishes through short food reels. Run a restaurant or cafe? Share your reels and reach new food lovers.
            </p>

            <div className="mt-8 font-sans flex flex-wrap items-center gap-4">
              <Link
                to="/reels"
                className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3 sm:py-3.5 rounded-tl-full rounded-bl-full  bg-brand hover:bg-brand-hover text-white font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-all active:scale-95"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/25 text-white">
                  <LuPlay className="w-3 h-3 fill-current ml-0.5" />
                </span>
                Explore Food Reels
              </Link>

              {!role && (
                <Link
                  to="/auth?mode=register&role=partner"
                  className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-tl-full rounded-bl-full  bg-white hover:bg-cream border border-[var(--color-border)] text-navy font-bold text-sm sm:text-base shadow-2xs transition-all active:scale-95"
                >
                  List Your Restaurant
                </Link>
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-[var(--color-border)] flex flex-wrap gap-x-6 gap-y-2.5 text-xs sm:text-sm font-semibold text-navy/80">
              {["Real Kitchen Reels", "Direct Restaurant Visit"].map((point) => (
                <span key={point} className="inline-flex items-center gap-1.5">
                  <LuCheck className="w-4 h-4 text-brand-deep" />
                  {point}
                </span>
              ))}
            </div>
          </div>

          {/* Hero Right */}
          <HeroVisual />
        </div>
      </section>

      {/* 2. FLOATING 4-FEATURE STRIP */}
      <div
        data-feature-strip
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-12 relative z-20"
      >
        <div className="bg-white rounded-2xl shadow-[0_12px_36px_rgba(38,38,90,0.08)] border border-[var(--color-border)] p-4 sm:p-6 grid grid-cols-2 md:grid-cols-4 gap-6 items-center">
          {FEATURES.map(({ title, subtitle, icon: Icon, iconBg }) => (
            <div key={title} data-feature-card className="flex items-center gap-3.5">
              <div data-feature-icon className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${iconBg}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-display text-xs sm:text-sm font-bold leading-snug text-navy">{title}</h4>
                <p className="mt-0.5 text-[11px] sm:text-xs text-muted-text font-medium">{subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. HOW IT WORKS */}
      <section data-how-section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-brand-deep">
              • HOW IT WORKS •
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-wide leading-snug text-navy">
              Find. Watch. Enjoy.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-muted-text max-w-lg">
              Discover amazing food, follow your favourites, and never miss a delicious moment!
            </p>
          </div>

          <Link
            to="/reels"
            className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-tl-full rounded-bl-full  bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm shadow-sm transition active:scale-95"
          >
            <span>Start Exploring</span>
            <LuArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-[1.5fr_0.8fr] gap-10 items-center">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 relative">
            {HOW_STEPS.map(({ step, title, description, icon: Icon, iconColor, to }) => (
              <Link
                key={step}
                to={to}
                data-how-step
                className="group flex flex-col items-center text-center relative rounded-2xl p-2  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <div className="relative motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-110 motion-safe:group-focus-visible:scale-110">
                  <span className="absolute -top-1 -right-1 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-white font-black text-[10px] shadow">
                    {step}
                  </span>
                  <div
                    data-step-icon
                    className={`flex h-16 w-16 items-center justify-center rounded-full bg-cream ${iconColor} shadow-xs`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
                <h3 className="mt-4 font-display text-base font-semibold tracking-wide leading-snug text-navy group-hover:text-brand transition-colors">{title}</h3>
                <p className="mt-1.5 text-xs text-muted-text max-w-[180px] leading-relaxed">
                  {description}
                </p>
              </Link>
            ))}
          </div>

          <div data-taste-card className="flex items-center justify-center lg:justify-end gap-4 relative">
            <div className="text-right select-none">
              <span className="block font-display text-2xl text-navy font-bold leading-snug">
                Explore
              </span>
              <span className="block font-display text-2xl text-brand font-bold leading-snug">
                the Taste!
              </span>
              <svg className="w-14 h-8 ml-auto text-navy/70 mt-1" viewBox="0 0 50 30" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 5 C20 15, 30 20, 45 15 M38 8 L45 15 L38 22" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full overflow-hidden shadow-xl ring-4 ring-orange-100 shrink-0">
              <img
                src="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=80"
                alt="Appetizing saffron biryani dish"
                className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. POPULAR FOOD REELS & RESTAURANT OWNER CARD */}
      <section data-reels-section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div data-reels-header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="w-1 h-6 bg-brand rounded-full inline-block" />
            <h3 className="font-display text-lg sm:text-xl font-bold leading-snug text-navy">
              Popular Food Reels
            </h3>
          </div>

          <Link
            to="/reels"
            className="text-xs sm:text-sm font-bold text-brand hover:text-brand-deep transition-colors"
          >
            Explore More →
          </Link>
        </div>

        <div className="space-y-6">
          {isLoading ? (
            <div className="flex justify-center py-10">
              <div className="h-8 w-8 rounded-full border-4 border-brand/30 border-t-brand animate-spin" />
            </div>
          ) : reels.length === 0 ? (
            <p className="text-sm text-muted-text py-6">No food reels uploaded yet.</p>
          ) : (
            <div className="flex gap-3.5 sm:gap-4 overflow-x-auto pb-3 scrollbar-hide">
              {reels.slice(0, 6).map((reel) => (
                <Link
                  key={reel._id}
                  to="/reels"
                  className="group relative aspect-[4/5] w-[160px] sm:w-[180px] shrink-0 rounded-xl overflow-hidden bg-black shadow-sm hover:shadow-md transition-all"
                >
                  <video
                    src={reel.video}
                    muted
                    playsInline
                    loop
                    preload="metadata"
                    onMouseEnter={(e) => e.currentTarget.play().catch(() => { })}
                    onMouseLeave={(e) => {
                      e.currentTarget.pause();
                      e.currentTarget.currentTime = 0;
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/20 to-transparent pointer-events-none" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    <div className="h-10 w-10 rounded-full bg-brand/90 text-white flex items-center justify-center shadow">
                      <LuPlay className="w-4 h-4 fill-current ml-0.5" />
                    </div>
                  </div>
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white pointer-events-none">
                    {reel.name && <p className="text-xs font-bold truncate">{reel.name}</p>}
                    <div className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-white/90">
                      <LuHeart className="w-3 h-3 fill-current text-brand" />
                      <span>{reel.likeCount || 0}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {!role && (
            <div
              data-partner-banner
              className="rounded-tl-4xl rounded-br-4xl  bg-[#18183E] text-white p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md border border-white/10"
            >
              <div className="max-w-xl">
                <h4 className="font-display text-xl sm:text-2xl font-semibold tracking-wide text-white">
                  Are you a Restaurant Owner?
                </h4>
                <p className="mt-2.5 text-xs sm:text-sm text-gray-300 leading-relaxed">
                  Showcase your food, attract more customers and grow your business with {BRAND.name}.
                </p>
                <div className="mt-5">
                  <Link
                    to="/auth?mode=register&role=partner"
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-tl-full rounded-bl-full  bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm shadow-sm transition active:scale-95"
                  >
                    Partner with Us →
                  </Link>
                </div>
              </div>

              <div
                data-storefront-icon
                className="shrink-0 flex items-center justify-center bg-white/10 p-5 rounded-2xl border border-white/10 will-change-transform"
              >
                <svg className="w-20 h-20 text-brand" viewBox="0 0 64 64" fill="none" stroke="currentColor">
                  <path d="M8 24h48l-4-12H12L8 24z" fill="#E08A2B" stroke="#E08A2B" strokeWidth="2" />
                  <path d="M8 24c0 3 4 3 4 0s4 3 4 0 4 3 4 0 4 3 4 0 4 3 4 0 4 3 4 0 4 3 4 0 4 3 4 0" stroke="white" strokeWidth="2" fill="none" />
                  <path d="M12 24v28h40V24" stroke="white" strokeWidth="2" />
                  <rect x="26" y="34" width="12" height="18" stroke="white" strokeWidth="2" />
                  <rect x="16" y="32" width="7" height="10" stroke="#E08A2B" strokeWidth="2" />
                  <rect x="41" y="32" width="7" height="10" stroke="#E08A2B" strokeWidth="2" />
                </svg>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
