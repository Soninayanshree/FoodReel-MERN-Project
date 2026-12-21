import React from "react";
import { Link } from "react-router-dom";

const VARIANT_CLASSES = {
  primary:
    "bg-[#E08A2B] hover:bg-brand-hover text-white shadow-sm",
  secondary:
    "bg-[#FDF8EE] hover:bg-[#FBF1DC] border border-[#E8DFCE] text-[#26265A]",
  outline:
    "bg-white hover:bg-[#FBF1DC] border border-[#E8DFCE] text-[#26265A]",
};

const SIZE_CLASSES = {
  sm: "px-4 py-2 text-xs",
  md: "px-5 py-2.5 text-xs sm:text-sm",
  lg: "px-6 sm:px-7 py-3 sm:py-3.5 text-sm sm:text-base",
};

const BASE_CLASSES =
  "inline-flex items-center justify-center gap-2 font-bold transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";

const Button = ({
  variant = "primary",
  size = "md",
  type = "button",
  disabled = false,
  onClick,
  to,
  href,
  className = "",
  children,
  ...rest
}) => {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const radiusClass = className.includes("rounded-") ? "" : "rounded-tl-full rounded-bl-full";
  const classes = `${BASE_CLASSES} ${radiusClass} ${variantClass} ${sizeClass} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} onClick={onClick} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} onClick={onClick} className={classes} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={classes}
      {...rest}
    >
      {children}
    </button>
  );
};

export default Button;
