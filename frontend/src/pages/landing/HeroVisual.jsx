import React from "react";
import { Link } from "react-router-dom";
import { LuPlay } from "react-icons/lu";
import { BRAND } from "../../config/brand";
import HERO_IMAGE from "../../assets/images/hero_img.png";

const HeroVisual = () => {
  return (
    <div className="relative flex items-center justify-center py-4 sm:py-6">
      <div className="relative w-[310px] h-[310px] sm:w-[410px] sm:h-[410px] lg:w-[480px] lg:h-[480px] max-w-full flex items-center justify-center">
        {/* Soft Organic Cream Backdrop & Circular Orbit Rings */}
        <div
          className="absolute inset-5 rounded-[46%_54%_52%_48%/48%_44%_56%_52%] bg-cream border border-brand/20 shadow-inner pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 rounded-full border border-dashed border-brand/35 pointer-events-none"
          aria-hidden="true"
        />

        {/* Curved Route Arcs & Accent Dots */}
        <svg
          className="absolute -inset-3 w-[calc(100%+1.5rem)] h-[calc(100%+1.5rem)] pointer-events-none text-brand/45"
          viewBox="0 0 400 400"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M34 126 C 72 34, 298 16, 366 116"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="6 6"
            strokeLinecap="round"
          />
          <path
            d="M48 308 C 128 386, 294 382, 368 286"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="5 7"
            strokeLinecap="round"
          />
          <circle cx="366" cy="116" r="5" fill="#E08A2B" />
          <circle cx="48" cy="308" r="4" fill="#26265A" />
        </svg>

        {/* Orbit Accent Dots */}
        <span
          className="absolute top-6 right-12 h-4 w-4 rounded-full bg-brand/25 blur-[1px] pointer-events-none"
          aria-hidden="true"
        />
        <span
          className="absolute bottom-20 right-3 h-2.5 w-2.5 rounded-full bg-navy/80 pointer-events-none"
          aria-hidden="true"
        />
        <span
          className="absolute top-16 left-5 h-3 w-3 rounded-full bg-brand pointer-events-none"
          aria-hidden="true"
        />

        {/* Main Phone Illustration (~22% larger, aspect ratio preserved) */}
        <img
          data-hero-phone
          src={HERO_IMAGE}
          alt={`${BRAND.name} signature plated dish`}
          className="relative z-10 w-[305px] sm:w-[400px] lg:w-[475px] max-h-[355px] sm:max-h-[440px] lg:max-h-[505px] h-auto max-w-[92%] object-contain drop-shadow-[0_28px_42px_rgba(38,38,90,0.24)] select-none will-change-transform"
        />

        {/* Orbit SVG 1 (Top-Left ~10 o'clock): Roasted Cashew */}
        <svg
          data-hero-float="cashew"
          className="absolute top-2 left-4 sm:top-3 sm:left-6 z-20 w-9 h-9 sm:w-11 sm:h-11 drop-shadow-md -rotate-12 pointer-events-none will-change-transform"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M32 10C22 7 12 14 11 25C10 34 17 40 24 38C28 37 29 33 26 29C23 25 24 20 29 19C34 18 37 12 32 10Z"
            fill="#F3D6A4"
            stroke="#B35E08"
            strokeWidth="1.5"
          />
          <path
            d="M20 16C16 19 15 24 16 29"
            stroke="#FFF7E6"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>

        {/* Orbit SVG 2 (Top-Right ~2 o'clock): Red Chilli */}
        <svg
          data-hero-float="chilli"
          className="absolute top-4 right-0 sm:top-6 sm:-right-2 z-20 w-11 h-11 sm:w-14 sm:h-14 drop-shadow-md rotate-12 pointer-events-none will-change-transform"
          viewBox="0 0 56 56"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M38 14C41 22 36 37 16 44C13 45 11 43 13 40C24 31 28 21 29 14C30 10 36 10 38 14Z"
            fill="#D9381E"
          />
          <path
            d="M33 13C34 9 37 7 40 6"
            stroke="#3E7B3B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M32 18C32 24 28 31 21 37"
            stroke="#FF856D"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.75"
          />
        </svg>

        {/* Orbit SVG 3 (Mid-Left ~9 o'clock): Fresh Herb Leaf */}
        <svg
          data-hero-float="herb"
          className="absolute -left-2 sm:-left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 drop-shadow-md -rotate-20 pointer-events-none will-change-transform"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M10 32C10 19 21 10 36 12C35 26 25 36 10 32Z"
            fill="#4E8C4A"
          />
          <path
            d="M11 31C18 24 26 18 35 13"
            stroke="#A8D89E"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>

        {/* Orbit SVG 4 (Mid-Right ~3 o'clock): Twin Basil Leaves */}
        <svg
          data-hero-float="leaf-right"
          className="absolute -right-2 sm:-right-4 top-[44%] z-20 w-9 h-9 sm:w-11 sm:h-11 drop-shadow-md rotate-12 pointer-events-none will-change-transform"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M14 34C13 22 22 13 36 14C35 27 26 36 14 34Z"
            fill="#4E8C4A"
          />
          <path
            d="M15 33C21 26 27 20 35 15"
            stroke="#B6E2AD"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M12 24C8 18 11 10 20 9C22 16 18 22 12 24Z"
            fill="#68A863"
          />
        </svg>

        {/* Orbit SVG 5 (Bottom-Right ~4-5 o'clock): Cherry Tomato */}
        <svg
          data-hero-float="tomato"
          className="absolute bottom-4 right-2 sm:bottom-6 sm:right-4 z-20 w-10 h-10 sm:w-12 sm:h-12 drop-shadow-md pointer-events-none will-change-transform"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="24" cy="26" r="13" fill="#E24329" />
          <ellipse
            cx="19"
            cy="21"
            rx="3.5"
            ry="2"
            transform="rotate(-25 19 21)"
            fill="#FF8C75"
            opacity="0.75"
          />
          <path
            d="M24 14L21 10M24 14L27 10M24 14L19 15M24 14L29 15"
            stroke="#3E7B3B"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        {/* Floating Map-to-Flavor Pill (Bottom-Left ~7 o'clock) */}
        <div className="absolute -bottom-2 left-1 sm:bottom-1 sm:-left-2 z-20 flex items-center gap-3 bg-cream-light/95 backdrop-blur-md rounded-full pl-4 pr-2 py-2 shadow-lg border border-brand/25">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-deep">
              YOUR MAP TO FLAVOR
            </p>
            <p className="text-xs sm:text-sm font-extrabold text-navy">
              Discover · Crave · Visit.
            </p>
          </div>
          <Link
            to="/reels"
            className="shrink-0 flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white hover:bg-brand-hover transition shadow-sm"
            aria-label="Watch reels"
          >
            <LuPlay className="w-3.5 h-3.5 fill-current ml-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HeroVisual;
