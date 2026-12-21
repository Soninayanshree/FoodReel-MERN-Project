
import React from "react";
import { Link } from "react-router-dom";
import {
  LuInstagram,
  LuYoutube,
  LuFacebook,
  LuHeart,
  LuUtensils
} from "react-icons/lu";
import { FaXTwitter } from "react-icons/fa6";
import RasaRouteLogo from "../assets/images/rasaroute-logo.png";

const Footer = () => {
  return (
    <footer className="w-full border-t border-white/10 bg-[#18183E] px-4 py-8 text-white sm:py-9">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 md:flex-row md:justify-between">

        {/* Brand Logo - Same as Navbar */}

        {/* Brand Logo */}
        <Link
          to="/"
          aria-label="RasaRoute Home"
          className="group inline-flex items-center justify-center
    rounded-tl-full rounded-br-full  border border-[#E8D8B8]
    bg-gradient-to-br from-[#FFFDF6] via-[#F8EEDB] to-[#EAD9B8]
    px-4 py-2
    shadow-[0_4px_15px_rgba(0,0,0,0.18)]
    transition-all duration-300
    hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(0,0,0,0.25)]"
        >
          <img
            src={RasaRouteLogo}
            alt="RasaRoute"
            className="h-10 w-auto max-w-[180px] object-contain"
          />
        </Link>


        {/* Footer Navigation */}
        <nav
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-gray-300"
          aria-label="Footer navigation"
        >
          {/* <Link to="/about" className="transition-colors hover:text-brand">
            About
          </Link> */}

          <Link to="/#" className="transition-colors hover:text-brand">
            Privacy
          </Link>

          <Link to="/#" className="transition-colors hover:text-brand">
            Terms
          </Link>

          <Link to="/contact" className="transition-colors hover:text-brand">
            Contact
          </Link>
        </nav>

        {/* Social Media */}
        <div className="flex flex-wrap items-center justify-center gap-3 text-gray-300">
          <span className="mr-1 text-xs text-gray-400">Follow Us:</span>

          {[
            { icon: LuInstagram, label: "Instagram", url: "https://instagram.com" },
            { icon: LuYoutube, label: "YouTube", url: "https://youtube.com" },
            { icon: LuFacebook, label: "Facebook", url: "https://facebook.com" },
            { icon: FaXTwitter, label: "X", url: "https://x.com" },
          ].map(({ icon: Icon, label, url }) => (
            <a
              key={label}
              href={url}
              target="_blank"
              rel="noreferrer"
              aria-label={label}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-brand hover:text-white"
            >
              <Icon className="h-4 w-4" />
            </a>
          ))}
        </div>

        {/* Copyright / Brand Message */}
        <p className="flex items-center gap-2 text-xs text-gray-400">
          <LuUtensils className="h-4 w-4 text-brand" />
          Discover. Share. Relish.
        </p>

      </div>
    </footer>
  );
};

export default Footer;
