import React from "react";
import { Link } from "react-router-dom";
import { BRAND } from "../config/brand";

/**
 * Pure SVG Logo Icon matching the RasaRoute brand identity:
 * - Map pin in golden orange (#E08A2B)
 * - Cream inner circle with navy play icon
 * - Cross-cutting tasting spoon with sage accent & navy bowl
 */
export const LogoIcon = ({ className = "w-9 h-9", ...props }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 select-none ${className}`}
    aria-hidden="true"
    {...props}
  >
    {/* Map Pin Body */}
    <path
      d="M50 11 C33.4 11 20 24.5 20 41 C20 56.8 38.2 76.5 48.2 86.6 C49.2 87.6 50.8 87.6 51.8 86.6 C61.8 76.5 80 56.8 80 41 C80 24.5 66.6 11 50 11 Z"
      fill="#E08A2B"
    />

    {/* Inner Circular Cutout */}
    <circle cx="50" cy="40" r="19" fill="#FBF1DC" />

    {/* Play Button Icon */}
    <path
      d="M44 31 L44 49 L59 40 Z"
      fill="#26265A"
    />

    {/* Spoon Handle (Sage Accent Border + Navy Core) */}
    <path
      d="M25 81 L53 49"
      stroke="#527D60"
      strokeWidth="5.5"
      strokeLinecap="round"
    />
    <path
      d="M26 80 L52 50"
      stroke="#26265A"
      strokeWidth="3.2"
      strokeLinecap="round"
    />

    {/* Spoon Head / Bowl */}
    <g transform="translate(64, 36) rotate(-48)">
      <ellipse cx="0" cy="0" rx="9" ry="6" fill="#26265A" />
      {/* Specular Highlight */}
      <path
        d="M-5 -3 C-2 -4.5 2 -4.5 5 -2.5"
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.45"
      />
    </g>
  </svg>
);

/**
 * RasaRoute Brand Logo Component
 * 
 * @param {'sm' | 'md' | 'lg' | 'xl'} size
 * @param {'horizontal' | 'stacked' | 'icon-only'} variant
 * @param {boolean} showSubtitle - Whether to show "Video Food Discovery"
 * @param {'default' | 'light'} themeMode - 'light' turns navy text into white/cream
 * @param {string} to - Wrap in link (defaults to '/')
 */
const Logo = ({
  size = "md",
  variant = "horizontal",
  showSubtitle = false,
  themeMode = "default",
  to = "/",
  className = "",
}) => {
  const isLight = themeMode === "light";
  const rasaTextColor = isLight ? "text-white" : "text-navy";
  const routeTextColor = "text-brand";
  const subtitleColor = isLight ? "text-cream/80" : "text-navy/75";

  const sizeConfig = {
    sm: {
      icon: "w-7 h-7",
      text: "text-lg",
      subtitle: "text-[9px] tracking-wider",
      gap: "gap-2",
    },
    md: {
      icon: "w-9 h-9",
      text: "text-2xl",
      subtitle: "text-[10px] tracking-widest",
      gap: "gap-2.5",
    },
    lg: {
      icon: "w-14 h-14",
      text: "text-3xl sm:text-4xl",
      subtitle: "text-xs tracking-widest",
      gap: "gap-3",
    },
    xl: {
      icon: "w-20 h-20",
      text: "text-4xl sm:text-5xl",
      subtitle: "text-sm tracking-widest",
      gap: "gap-4",
    },
  }[size] || {
    icon: "w-9 h-9",
    text: "text-2xl",
    subtitle: "text-[10px] tracking-widest",
    gap: "gap-2.5",
  };

  if (variant === "icon-only") {
    const iconContent = <LogoIcon className={sizeConfig.icon} />;
    return to ? (
      <Link to={to} className={`inline-flex items-center ${className}`} aria-label={BRAND.name}>
        {iconContent}
      </Link>
    ) : (
      <div className={`inline-flex items-center ${className}`}>{iconContent}</div>
    );
  }

  const isStacked = variant === "stacked";

  const content = (
    <div
      className={`inline-flex ${isStacked ? "flex-col items-center text-center" : "items-center"} ${sizeConfig.gap} ${className}`}
    >
      <LogoIcon className={sizeConfig.icon} />
      <div className="flex flex-col leading-none">
        <span className={`font-extrabold tracking-tight ${sizeConfig.text}`}>
          <span className={rasaTextColor}>{BRAND.nameParts?.[0] || "Rasa"}</span>
          <span className={routeTextColor}>{BRAND.nameParts?.[1] || "Route"}</span>
        </span>
        {showSubtitle && (
          <span className={`font-semibold uppercase mt-0.5 ${sizeConfig.subtitle} ${subtitleColor}`}>
            {BRAND.subtitle}
          </span>
        )}
      </div>
    </div>
  );

  return to ? (
    <Link to={to} className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-lg">
      {content}
    </Link>
  ) : (
    content
  );
};

export default Logo;
