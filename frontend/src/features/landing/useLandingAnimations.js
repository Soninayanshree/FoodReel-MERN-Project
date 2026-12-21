import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function useLandingAnimations(pageRef) {
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.to("[data-hero-phone]", {
        y: -14,
        rotation: 1.5,
        duration: 3.4,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });

      const floaters = [
        { target: '[data-hero-float="cashew"]', y: -10, x: 4, rotation: -6, duration: 2.9, delay: 0 },
        { target: '[data-hero-float="chilli"]', y: -12, x: -4, rotation: 18, duration: 3.3, delay: 0.4 },
        { target: '[data-hero-float="herb"]', y: 9, x: -3, rotation: -14, duration: 3.7, delay: 0.8 },
        { target: '[data-hero-float="leaf-right"]', y: -8, x: 4, rotation: 20, duration: 3.4, delay: 0.3 },
        { target: '[data-hero-float="tomato"]', y: -9, x: 3, rotation: 8, duration: 3.1, delay: 0.6 },
      ];

      floaters.forEach(({ target, ...opts }) => {
        gsap.to(target, { ...opts, ease: "sine.inOut", repeat: -1, yoyo: true });
      });

      const scrollReveal = (target, trigger, vars = {}) => {
        gsap.from(target, {
          duration: 0.6,
          ease: "power2.out",
          clearProps: "transform",
          ...vars,
          scrollTrigger: { trigger, start: "top 86%", once: true },
        });
      };

      scrollReveal("[data-feature-card]", "[data-feature-strip]", { y: 22, opacity: 0, stagger: 0.1 });
      scrollReveal("[data-feature-icon]", "[data-feature-strip]", { scale: 0.75, rotation: -8, stagger: 0.1, ease: "back.out(1.7)" });
      scrollReveal("[data-how-step]", "[data-how-section]", { y: 28, opacity: 0, stagger: 0.14 });
      scrollReveal("[data-step-icon]", "[data-how-section]", { scale: 0.7, stagger: 0.14, ease: "back.out(1.8)" });
      scrollReveal("[data-taste-card]", "[data-how-section]", { x: 24, opacity: 0, duration: 0.7 });
      scrollReveal("[data-reels-header]", "[data-reels-section]", { y: 20, opacity: 0 });
      scrollReveal("[data-partner-banner]", "[data-partner-banner]", { y: 28, opacity: 0, duration: 0.65 });

      gsap.to("[data-storefront-icon]", {
        y: -6,
        duration: 2.6,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    }, pageRef);

    return () => ctx.revert();
  }, [pageRef]);
}
