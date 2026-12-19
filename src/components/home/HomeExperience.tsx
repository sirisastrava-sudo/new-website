"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowDown, ArrowUp, Sparkles } from "lucide-react";
import type { QualityTier } from "./quality";
import { downgradeQuality, selectQualityTier } from "./quality";
import { HOME_SCENES } from "./content";
import { getProgress, subscribeProgress } from "./scroll/progressStore";
import { sceneIndexAt } from "./scroll/sceneTimeline";
import { useScrollProgress } from "./scroll/useScrollProgress";

const Stage = dynamic(() => import("./Stage").then((module) => module.Stage), { ssr: false });

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const context =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ??
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });
    const supported = Boolean(context);
    const extension = context?.getExtension("WEBGL_lose_context");
    extension?.loseContext();
    return supported;
  } catch {
    return false;
  }
}

function ProgressRail() {
  const progress = useSyncExternalStore(subscribeProgress, getProgress, () => 0);
  const active = sceneIndexAt(progress);
  return (
    <nav className="home-progress" aria-label="Home experience sections">
      {HOME_SCENES.map((scene, index) => (
        <a
          key={scene.id}
          className="home-progress__link"
          href={`#scene-${scene.id}`}
          aria-label={`Go to ${scene.label}`}
          aria-current={index === active ? "step" : undefined}
          title={scene.label}
        >
          <span className="home-progress__dot" aria-hidden="true" />
          <span className="sr-only">{scene.label}</span>
        </a>
      ))}
    </nav>
  );
}

export function HomeExperience({ children }: { children: React.ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(false);
  const [stageVisible, setStageVisible] = useState(true);
  const [tier, setTier] = useState<QualityTier>("medium");
  const hasDowngraded = useRef(false);

  useScrollProgress(container);

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(motionPreference.matches);
    updateMotion();
    motionPreference.addEventListener("change", updateMotion);
    setWebglAvailable(supportsWebGL());

    const navigatorWithMemory = navigator as Navigator & { deviceMemory?: number };
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    setTier(selectQualityTier({
      hardwareConcurrency: navigator.hardwareConcurrency,
      deviceMemory: navigatorWithMemory.deviceMemory,
      coarsePointer,
    }));
    setReady(true);

    return () => motionPreference.removeEventListener("change", updateMotion);
  }, []);

  useEffect(() => {
    if (!container) return;
    const observer = new IntersectionObserver(([entry]) => setStageVisible(entry.isIntersecting), { threshold: 0 });
    observer.observe(container);
    const updateVisibility = () => setStageVisible(!document.hidden);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, [container]);

  useEffect(() => {
    const handleHomeEnd = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();
      const target = document.getElementById(event.key === "Home" ? `scene-${HOME_SCENES[0].id}` : `scene-${HOME_SCENES.at(-1)?.id}`);
      target?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" });
    };
    window.addEventListener("keydown", handleHomeEnd);
    return () => window.removeEventListener("keydown", handleHomeEnd);
  }, [reducedMotion]);

  const handleContextLost = useCallback(() => setWebglAvailable(false), []);
  const handleSlowFrame = useCallback(() => {
    if (hasDowngraded.current) return;
    hasDowngraded.current = true;
    setTier((current) => downgradeQuality(current));
  }, []);

  const showStage = ready && webglAvailable && !reducedMotion;
  return (
    <div
      className={`home-experience${showStage ? "" : " home-experience--static"}`}
      ref={setContainer}
      data-testid="home-experience"
    >
      {showStage && (
        <div className="home-stage" aria-hidden="true" data-testid="home-stage">
          <Stage tier={tier} active={stageVisible} onContextLost={handleContextLost} onSlowFrame={handleSlowFrame} />
          <div className="home-stage__wash" />
        </div>
      )}
      <a className="home-skip" href="#site-footer">
        <Sparkles size={15} aria-hidden="true" /> Skip animation
      </a>
      {children}
      <ProgressRail />
      <a className="home-scroll-cue" href={`#scene-${HOME_SCENES[1].id}`}>
        <span>Scroll to explore</span><ArrowDown size={17} aria-hidden="true" />
      </a>
      <span className="home-scroll-top" aria-hidden="true"><ArrowUp size={13} /> SASTRAVA</span>
    </div>
  );
}
