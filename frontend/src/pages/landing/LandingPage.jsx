import React from "react";
import { Link } from "react-router-dom";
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

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80";

const LandingPage = () => {
  const popularReels = [
    {
      id: "1",
      title: "Steamed Dim Sums with Spicy Dip",
      views: "245K",
      img: "https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "2",
      title: "Handmade Momos & Chilli Oil",
      views: "320K",
      img: "https://images.unsplash.com/photo-1625242661157-e63080e72957?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "3",
      title: "Hot Cheesy Mozzarella Pull",
      views: "410K",
      img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "4",
      title: "Clay Oven Paneer Tikka",
      views: "189K",
      img: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "5",
      title: "Belgian Chocolate Truffle",
      views: "179K",
      img: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
    },
  ];

  return (
    <div className="bg-white text-navy font-sans overflow-hidden">
      
      {/* =========================================================================
          1. HERO SECTION (Tagline Left + Image Right)
      ========================================================================= */}
      <section className="relative bg-cream-light pt-8 pb-16 md:pt-12 md:pb-24 border-b border-[var(--color-border)] overflow-hidden">
        {/* Soft background radial glow */}
        <div className="absolute right-0 top-1/4 w-[420px] h-[420px] bg-brand/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-14 items-center">
          
          {/* Hero Left: Tagline, Copy & CTAs */}
          <div>
            {/* Eyebrow Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-cream/90 border border-brand/30 shadow-xs backdrop-blur-xs">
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

            {/* Main Headline (Outfit ExtraBold + Hind for Devanagari) */}
            <h1 className="mt-6 font-display text-5xl sm:text-6xl lg:text-[4.25rem] font-extrabold tracking-[-0.03em] text-navy leading-[1.04]">
              See the{" "}
              <span className="font-sanskrit font-bold tracking-normal">
                रस
              </span>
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

            {/* Supporting Tagline (Plus Jakarta Sans) */}
            <p className="mt-5 font-sans text-base sm:text-lg text-muted-text max-w-lg leading-[1.65] font-medium">
              Watch real dish reels from nearby kitchens, check exact prices, and
              navigate straight to the restaurant—no endless scrolling, no fake reviews.
            </p>

            {/* Dual CTA Buttons (Plus Jakarta Sans) */}
            <div className="mt-8 font-sans flex flex-wrap items-center gap-4">
              <Link
                to="/reels"
                className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-all active:scale-95"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/25 text-white">
                  <LuPlay className="w-3 h-3 fill-current ml-0.5" />
                </span>
                Explore Food Reels
              </Link>

              <Link
                to="/auth?mode=register&role=partner"
                className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-white hover:bg-cream border border-[var(--color-border)] text-navy font-bold text-sm sm:text-base shadow-2xs transition-all active:scale-95"
              >
                List Your Restaurant
              </Link>
            </div>

            {/* Quick Value Points */}
            <div className="mt-8 pt-6 border-t border-[var(--color-border)] flex flex-wrap gap-x-6 gap-y-2.5 text-xs sm:text-sm font-semibold text-navy/80">
              <span className="inline-flex items-center gap-1.5">
                <LuCheck className="w-4 h-4 text-brand-deep" />
                0% Commission
              </span>
              <span className="inline-flex items-center gap-1.5">
                <LuCheck className="w-4 h-4 text-brand-deep" />
                Real Kitchen Reels
              </span>
              <span className="inline-flex items-center gap-1.5">
                <LuCheck className="w-4 h-4 text-brand-deep" />
                Direct Restaurant Visit
              </span>
            </div>
          </div>

          {/* Hero Right: Clean Framed Food Image */}
          <div className="relative flex justify-center">
            <div className="relative w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-navy">
              <img
                src={HERO_IMAGE}
                alt={`${BRAND.name} featured food spread`}
                className="w-full h-[320px] sm:h-[400px] lg:h-[430px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

              {/* Bottom Caption Overlay */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 bg-white/95 backdrop-blur-md rounded-2xl px-4 py-3 shadow-md border border-[var(--color-border)]">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-deep">
                    YOUR MAP TO FLAVOR
                  </p>
                  <p className="text-sm font-extrabold text-navy">
                    Discover · Crave · Visit.
                  </p>
                </div>
                <Link
                  to="/reels"
                  className="shrink-0 flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white hover:bg-brand-hover transition"
                  aria-label="Watch reels"
                >
                  <LuPlay className="w-4 h-4 fill-current ml-0.5" />
                </Link>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* =========================================================================
          2. FLOATING 4-FEATURE STRIP (Beneath Hero)
      ========================================================================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-12 relative z-20">
        <div className="bg-white rounded-2xl shadow-[0_12px_36px_rgba(38,38,90,0.08)] border border-[var(--color-border)] p-4 sm:p-6 grid grid-cols-2 md:grid-cols-4 gap-6 items-center">
          
          {/* Feature 1 */}
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream text-brand-deep">
              <LuPlay className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold text-navy">Short Food Reels</h4>
              <p className="text-[11px] sm:text-xs text-muted-text font-medium">Discover in seconds</p>
            </div>
          </div>

          {/* Feature 2 */}
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream text-brand-deep">
              <LuMapPin className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold text-navy">Local Restaurants</h4>
              <p className="text-[11px] sm:text-xs text-muted-text font-medium">Find nearby gems</p>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-500">
              <LuHeart className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold text-navy">Like & Save</h4>
              <p className="text-[11px] sm:text-xs text-muted-text font-medium">Your favourite bites</p>
            </div>
          </div>

          {/* Feature 4 */}
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream text-brand-deep">
              <LuUsers className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold text-navy">Food Community</h4>
              <p className="text-[11px] sm:text-xs text-muted-text font-medium">Be part of the crowd</p>
            </div>
          </div>

        </div>
      </div>

      {/* =========================================================================
          3. HOW IT WORKS SECTION ("Find. Watch. Enjoy.")
      ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-brand-deep">
              • HOW IT WORKS •
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-navy tracking-tight">
              Find. Watch. Enjoy.
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-text max-w-lg">
              Discover amazing food, follow your favourites, and never miss a delicious moment!
            </p>
          </div>

          <Link
            to="/reels"
            className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm shadow-sm transition active:scale-95"
          >
            <span>Start Exploring</span>
            <LuArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 3 Step Flow with "Explore the Taste!" Graphic on Right */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-[1.5fr_0.8fr] gap-10 items-center">
          
          {/* Left: The 3 Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 relative">
            
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center relative">
              <div className="relative">
                <span className="absolute -top-1 -right-1 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-white font-black text-[10px] shadow">
                  1
                </span>
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cream text-brand-deep shadow-xs">
                  <LuPlay className="w-6 h-6" />
                </div>
              </div>
              <h3 className="mt-4 text-base font-extrabold text-navy">Watch Reels</h3>
              <p className="mt-1 text-xs text-muted-text max-w-[180px] leading-relaxed">
                Explore mouth-watering food videos
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center relative">
              <div className="relative">
                <span className="absolute -top-1 -right-1 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-white font-black text-[10px] shadow">
                  2
                </span>
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cream text-red-500 shadow-xs">
                  <LuHeart className="w-6 h-6" />
                </div>
              </div>
              <h3 className="mt-4 text-base font-extrabold text-navy">Like & Save</h3>
              <p className="mt-1 text-xs text-muted-text max-w-[180px] leading-relaxed">
                Keep your favourite dishes
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center relative">
              <div className="relative">
                <span className="absolute -top-1 -right-1 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-white font-black text-[10px] shadow">
                  3
                </span>
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cream text-brand-deep shadow-xs">
                  <LuStore className="w-6 h-6" />
                </div>
              </div>
              <h3 className="mt-4 text-base font-extrabold text-navy">Find Restaurant</h3>
              <p className="mt-1 text-xs text-muted-text max-w-[180px] leading-relaxed">
                Visit or order directly
              </p>
            </div>

          </div>

          {/* Right: "Explore the Taste!" Banner with Dish Photo */}
          <div className="flex items-center justify-center lg:justify-end gap-4 relative">
            <div className="text-right select-none">
              <span className="block font-serif italic text-2xl text-navy font-bold tracking-tight">
                Explore
              </span>
              <span className="block font-serif italic text-2xl text-brand font-bold tracking-tight -mt-1">
                the Taste!
              </span>
              <svg className="w-14 h-8 ml-auto text-navy/70 mt-1" viewBox="0 0 50 30" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 5 C20 15, 30 20, 45 15 M38 8 L45 15 L38 22" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            {/* Appetizing Plated Dish Image */}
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

      {/* =========================================================================
          4. POPULAR FOOD REELS & RESTAURANT OWNER CARD
      ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        
        {/* Header with Orange Bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="w-1 h-6 bg-brand rounded-full inline-block" />
            <h3 className="text-lg sm:text-xl font-extrabold text-navy">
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

        {/* 5 Thumbnails Grid + Restaurant Owner Banner */}
        <div className="space-y-6">
          
          {/* Thumbnails row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5 sm:gap-4">
            {popularReels.map((reel) => (
              <Link
                key={reel.id}
                to="/reels"
                className="group relative aspect-[4/5] rounded-xl overflow-hidden bg-gray-900 shadow-sm hover:shadow-md transition-all"
              >
                <img
                  src={reel.img}
                  alt={reel.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Play icon in center on hover */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="h-10 w-10 rounded-full bg-brand/90 text-white flex items-center justify-center shadow">
                    <LuPlay className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                </div>

                {/* View count at bottom-left */}
                <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1 text-white text-[11px] font-bold">
                  <LuPlay className="w-3 h-3 fill-current" />
                  <span>{reel.views}</span>
                </div>
              </Link>
            ))}
          </div>

          {/* Restaurant Owner Banner (matching the mockup) */}
          <div className="rounded-2xl bg-[#18183E] text-white p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md border border-white/10">
            <div className="max-w-xl">
              <h4 className="text-xl sm:text-2xl font-extrabold text-white">
                Are you a Restaurant Owner?
              </h4>
              <p className="mt-2 text-xs sm:text-sm text-gray-300 leading-relaxed">
                Showcase your food, attract more customers and grow your business with {BRAND.name}.
              </p>
              <div className="mt-5">
                <Link
                  to="/food-partner/register"
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm shadow-sm transition active:scale-95"
                >
                  Partner with Us →
                </Link>
              </div>
            </div>

            {/* Storefront graphic */}
            <div className="shrink-0 flex items-center justify-center bg-white/10 p-5 rounded-2xl border border-white/10">
              <svg className="w-20 h-20 text-brand" viewBox="0 0 64 64" fill="none" stroke="currentColor">
                {/* Store awning */}
                <path d="M8 24h48l-4-12H12L8 24z" fill="#E08A2B" stroke="#E08A2B" strokeWidth="2" />
                <path d="M8 24c0 3 4 3 4 0s4 3 4 0 4 3 4 0 4 3 4 0 4 3 4 0 4 3 4 0 4 3 4 0 4 3 4 0 4 3 4 0 4 3 4 0" stroke="white" strokeWidth="2" fill="none" />
                {/* Store walls and door */}
                <path d="M12 24v28h40V24" stroke="white" strokeWidth="2" />
                <rect x="26" y="34" width="12" height="18" stroke="white" strokeWidth="2" />
                <rect x="16" y="32" width="7" height="10" stroke="#E08A2B" strokeWidth="2" />
                <rect x="41" y="32" width="7" height="10" stroke="#E08A2B" strokeWidth="2" />
              </svg>
            </div>
          </div>

        </div>

      </section>

    </div>
  );
};

export default LandingPage;
