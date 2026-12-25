import RasaRouteLogo from "../../assets/images/rasaroute.png";

const SIZE_CLASSES = {
  sm: "h-6 w-auto max-w-[180px] object-contain",
  md: "h-9 w-auto object-contain",
  lg: "h-11 w-auto max-w-[190px] object-contain sm:h-12 sm:max-w-[220px]",
};

const Logo = ({ size = "md", variant = "default", alt = "RasaRoute", className = "" }) => {
  const img = (
    <img
      src={RasaRouteLogo}
      alt={alt}
      className={`${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${variant === "default" ? className : ""}`.trim()}
    />
  );

  if (variant === "badge") {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-tl-full rounded-br-full border border-[#E8D8B8] bg-gradient-to-br from-[#FFFDF6] via-[#F8EEDB] to-[#EAD9B8] px-4 py-2 shadow-[0_4px_15px_rgba(0,0,0,0.18)] ${className}`.trim()}
      >
        {img}
      </span>
    );
  }

  return img;
};

export default Logo;
