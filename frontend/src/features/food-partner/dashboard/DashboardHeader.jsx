import React from "react";
import { Link } from "react-router-dom";
import { LuClapperboard, LuPlay } from "react-icons/lu";

const DashboardHeader = ({ partnerName }) => {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#FFFDF8] via-[#FBF1DC]/80 to-[#FCEAD0]/75 border border-[#E8DFCE] px-6 py-6 sm:px-8 sm:py-7 shadow-[0_4px_20px_rgba(38,38,90,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-6">
      {/* Subtle Decorative Background Wave SVG */}
      <svg
        className="pointer-events-none absolute right-0 top-0 h-full w-72 text-[#E08A2B]/10"
        viewBox="0 0 300 160"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M110 0C150 48 180 110 300 95V0H110Z"
          fill="currentColor"
        />
        <path
          d="M170 160C205 112 245 96 300 118V160H170Z"
          fill="currentColor"
        />
      </svg>

      {/* Left: Eyebrow, Heading with Accent Rays SVG & Subtitle */}
      <div className="relative z-10 max-w-xl">
        <p className="text-xs font-extrabold uppercase tracking-wider text-brand-deep mb-1.5 flex items-center gap-1.5">
          <LuClapperboard className="w-3.5 h-3.5" />
          <span>Partner Studio</span>
        </p>

        <div className="relative inline-flex items-start gap-1.5">
          <h1 className="font-display text-2xl sm:text-3xl lg:text-[2.35rem] font-extrabold text-navy tracking-tight leading-tight">
            Welcome back,{" "}
            <span className="text-[#E08A2B]">{partnerName}!</span>
          </h1>

          {/* 3 Accent Rays SVG */}
          <svg
            className="w-6 h-6 text-[#E08A2B] shrink-0 -mt-1"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M5 12L12 5M9 17L20 11M11 22L21 20"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <p className="mt-1.5 text-sm sm:text-[15px] text-muted-text font-medium">
          Here&apos;s what&apos;s happening with your food reels.
        </p>

        {/* Subtle Curved Accent Swirl SVG */}
        <svg
          className="mt-2.5 w-20 h-3 text-[#E08A2B]/65"
          viewBox="0 0 90 14"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2 8C24 2 54 12 86 5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Right: Decorative Creator Illustration SVGs + Create Reel CTA */}
      <div className="relative z-10 flex items-center gap-5 self-start md:self-center">
        {/* Decorative Creator Clapperboard & Food Garnish SVG (Desktop/Tablet) */}
        <svg
          className="hidden sm:block w-24 h-20 text-[#B35E08]/75 shrink-0 select-none"
          viewBox="0 0 120 96"
          fill="none"
          aria-hidden="true"
        >
          {/* Small Heart */}
          <path
            d="M18 34C18 30 23 28 26 31C29 28 34 30 34 34C34 39 26 44 26 44C26 44 18 39 18 34Z"
            stroke="#E08A2B"
            strokeWidth="1.8"
            fill="#FBF1DC"
          />
          {/* Clapperboard Outline */}
          <g transform="translate(50, 14) rotate(8)">
            <rect
              x="0"
              y="14"
              width="48"
              height="34"
              rx="6"
              fill="#FFFFFF"
              stroke="#B35E08"
              strokeWidth="2"
            />
            <path
              d="M2 14L46 14L44 4L0 4L2 14Z"
              fill="#FBF1DC"
              stroke="#B35E08"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M12 4L17 14M26 4L31 14"
              stroke="#E08A2B"
              strokeWidth="2"
            />
            <path d="M20 24L31 31L20 38V24Z" fill="#E08A2B" />
          </g>
          {/* Leafy Garnish */}
          <path
            d="M32 76C42 64 60 62 76 68"
            stroke="#E08A2B"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.55"
          />
          <ellipse
            cx="48"
            cy="64"
            rx="6"
            ry="3"
            transform="rotate(-24 48 64)"
            fill="#E08A2B"
            opacity="0.25"
          />
          <ellipse
            cx="64"
            cy="62"
            rx="6"
            ry="3"
            transform="rotate(14 64 62)"
            fill="#E08A2B"
            opacity="0.25"
          />
        </svg>

        <Link
          to="/create-food"
          className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#E08A2B] hover:bg-brand-hover text-white font-bold text-sm shadow-[0_6px_18px_rgba(224,138,43,0.32)] hover:shadow-[0_8px_22px_rgba(224,138,43,0.4)] hover:-translate-y-0.5 transition-all active:scale-95"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#E08A2B]">
            <LuPlay className="w-3 h-3 fill-current ml-0.5" />
          </span>
          <span>Create Reel</span>
        </Link>
      </div>
    </div>
  );
};

export default DashboardHeader;
