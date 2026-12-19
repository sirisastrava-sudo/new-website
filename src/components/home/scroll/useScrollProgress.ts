"use client";

import { useEffect } from "react";
import { setProgress } from "./progressStore";

export function useScrollProgress(container: HTMLElement | null): void {
  useEffect(() => {
    if (!container) return;

    const update = () => {
      const bounds = container.getBoundingClientRect();
      const start = window.scrollY + bounds.top;
      const travel = Math.max(1, container.offsetHeight - window.innerHeight);
      setProgress((window.scrollY - start) / travel);
    };
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    let destroyLenis = () => {};
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reducedMotion) {
      let disposed = false;
      void Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]).then(([{ default: Lenis }, { gsap }, { ScrollTrigger }]) => {
        if (disposed) return;
        gsap.registerPlugin(ScrollTrigger);
        const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, autoRaf: true });
        const handleLenisScroll = () => {
          ScrollTrigger.update();
          onScroll();
        };
        lenis.on("scroll", handleLenisScroll);
        destroyLenis = () => {
          disposed = true;
          lenis.off("scroll", handleLenisScroll);
          lenis.destroy();
        };
      });
      destroyLenis = () => {
        disposed = true;
      };
    }

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      destroyLenis();
    };
  }, [container]);
}
