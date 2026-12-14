
import React, { useEffect, useRef, useState } from "react";

const BUTTON_LINK_SELECTOR =
  'a, button, [role="button"], .cursor-pointer';

const INPUT_SELECTOR =
  'input, textarea, select, [contenteditable="true"]';

const CustomCursor = () => {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const hoveredVideoRef = useRef(null);

  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [cursorMode, setCursorMode] = useState("default");
  const [isReelPlaying, setIsReelPlaying] = useState(false);
  const [pressed, setPressed] = useState(false);

  // Enable cursor only on desktop devices
  useEffect(() => {
    const finePointer = window.matchMedia(
      "(pointer: fine) and (hover: hover)"
    );

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const updateDevice = () => {
      setEnabled(finePointer.matches);
    };

    updateDevice();

    finePointer.addEventListener("change", updateDevice);

    return () => {
      finePointer.removeEventListener("change", updateDevice);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const mouse = { x: -100, y: -100 };
    const ringPosition = { x: -100, y: -100 };

    let rafId;

    // Smooth cursor animation
    const animateCursor = () => {
      const ease = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? 1
        : 0.18;

      ringPosition.x += (mouse.x - ringPosition.x) * ease;
      ringPosition.y += (mouse.y - ringPosition.y) * ease;

      if (ringRef.current) {
        ringRef.current.style.transform = `
          translate3d(${ringPosition.x}px, ${ringPosition.y}px, 0)
          translate(-50%, -50%)
        `;
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `
          translate3d(${mouse.x}px, ${mouse.y}px, 0)
          translate(-50%, -50%)
        `;
      }

      rafId = requestAnimationFrame(animateCursor);
    };

    const syncVideoPlayback = (video) => {
      if (!video) {
        setIsReelPlaying(false);
        return;
      }

      setIsReelPlaying(!video.paused && !video.ended);
    };

    // Detect hovered element
    const resolveCursorMode = (target) => {
      if (!(target instanceof Element)) return "default";

      if (window.getSelection()?.toString()) {
        hoveredVideoRef.current = null;
        return "hidden";
      }

      if (target.closest(INPUT_SELECTOR)) {
        hoveredVideoRef.current = null;
        return "hidden";
      }

      const reelContainer = target.closest('[data-cursor="reel"]');

      const video =
        target.closest("video") ||
        reelContainer?.querySelector("video") ||
        null;

      if (video || reelContainer) {
        hoveredVideoRef.current = video;
        syncVideoPlayback(video);
        return "reel";
      }

      hoveredVideoRef.current = null;

      if (target.closest(BUTTON_LINK_SELECTOR)) {
        return "interactive";
      }

      return "default";
    };

    const handleMouseMove = (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;

      if (ringPosition.x === -100) {
        ringPosition.x = event.clientX;
        ringPosition.y = event.clientY;
      }

      setVisible(true);

      const nextMode = resolveCursorMode(event.target);

      setCursorMode((current) =>
        current === nextMode ? current : nextMode
      );
    };

    // Update icon when video starts or pauses
    const handleVideoPlayback = (event) => {
      if (event.target === hoveredVideoRef.current) {
        syncVideoPlayback(event.target);
      }
    };

    const handleSelectionChange = () => {
      if (window.getSelection()?.toString()) {
        setCursorMode("hidden");
      }
    };

    const handleMouseLeave = () => setVisible(false);
    const handleMouseEnter = () => setVisible(true);

    const handleMouseDown = () => setPressed(true);
    const handleMouseUp = () => setPressed(false);

    rafId = requestAnimationFrame(animateCursor);

    window.addEventListener("mousemove", handleMouseMove, {
      passive: true,
    });

    window.addEventListener("mouseenter", handleMouseEnter);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);

    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("play", handleVideoPlayback, true);
    document.addEventListener("pause", handleVideoPlayback, true);
    document.addEventListener("ended", handleVideoPlayback, true);
    document.addEventListener(
      "selectionchange",
      handleSelectionChange
    );

    return () => {
      cancelAnimationFrame(rafId);

      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseenter", handleMouseEnter);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);

      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("play", handleVideoPlayback, true);
      document.removeEventListener("pause", handleVideoPlayback, true);
      document.removeEventListener("ended", handleVideoPlayback, true);
      document.removeEventListener(
        "selectionchange",
        handleSelectionChange
      );
    };
  }, [enabled]);

  if (!enabled) return null;

  const isHidden = !visible || cursorMode === "hidden";
  const isInteractive = cursorMode === "interactive";
  const isReel = cursorMode === "reel";

  return (
    <>
      {/* Outer Cursor Ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`
          pointer-events-none fixed top-0 left-0 z-[9999]
          hidden md:flex items-center justify-center
          rounded-full
          transition-[width,height,background-color,border-color,opacity]
          duration-200 ease-out
          will-change-transform

          ${isHidden ? "opacity-0" : "opacity-100"}

          ${isReel
            ? "h-12 w-12 border border-[#E08A2B] bg-[#E08A2B] text-white shadow-md"
            : isInteractive
              ? "h-12 w-12 border border-[#E08A2B] bg-[#E08A2B]/15"
              : "h-8 w-8 border border-[#26265A]/45 bg-transparent"
          }

          ${pressed ? "scale-90" : "scale-100"}
        `}
      >
        {/* Reel Play / Pause Icon */}
        {isReel && (
          isReelPlaying ? (
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M7 5h3.5v14H7V5zm6.5 0H17v14h-3.5V5z" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4 ml-0.5"
              aria-hidden="true"
            >
              <path d="M8 5.14v14l11-7-11-7z" />
            </svg>
          )
        )}
      </div>

      {/* Center Orange Dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`
          pointer-events-none fixed top-0 left-0 z-[9999]
          hidden md:block h-2 w-2 rounded-full
          bg-[#E08A2B]
          transition-opacity duration-150
          will-change-transform
          ${isHidden || isReel
            ? "opacity-0"
            : "opacity-100"
          }
        `}
      />
    </>
  );
};

export default CustomCursor;
