"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SceneWorld } from "./scenes/SceneWorld";
import { QUALITY_SETTINGS, type QualityTier } from "./quality";

function ContextLifecycle({ onLost }: { onLost: () => void }) {
  const { gl } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;
    const handleLost = (event: Event) => {
      event.preventDefault();
      onLost();
    };
    canvas.addEventListener("webglcontextlost", handleLost);
    return () => canvas.removeEventListener("webglcontextlost", handleLost);
  }, [gl, onLost]);

  return null;
}

function PerformanceProbe({ onSlowFrame }: { onSlowFrame: () => void }) {
  const { clock } = useThree();
  const startedAt = useRef<number | null>(null);
  const frames = useRef(0);
  const elapsed = useRef(0);
  const reported = useRef(false);

  useFrame((_, delta) => {
    startedAt.current ??= clock.elapsedTime;
    frames.current += 1;
    elapsed.current += delta;
    if (!reported.current && clock.elapsedTime - startedAt.current >= 1.5) {
      reported.current = true;
      if (frames.current > 0 && elapsed.current / frames.current > 0.024) onSlowFrame();
    }
  });
  return null;
}

export function Stage({
  tier,
  active,
  onContextLost,
  onSlowFrame,
}: {
  tier: QualityTier;
  active: boolean;
  onContextLost: () => void;
  onSlowFrame: () => void;
}) {
  const settings = QUALITY_SETTINGS[tier];
  const handleLost = useRef(onContextLost);
  const handleSlow = useRef(onSlowFrame);
  handleLost.current = onContextLost;
  handleSlow.current = onSlowFrame;

  return (
    <Canvas
      className="home-stage__canvas"
      aria-hidden="true"
      frameloop={active ? "always" : "demand"}
      dpr={[1, settings.dpr]}
      camera={{ position: [0, 0, 9.2], fov: 40, near: 0.1, far: 100 }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
      onCreated={({ gl, scene }) => {
        gl.setClearColor(new THREE.Color("#F7FAFC"), 1);
        scene.background = new THREE.Color("#F7FAFC");
      }}
    >
      <ContextLifecycle onLost={() => handleLost.current()} />
      <PerformanceProbe onSlowFrame={() => handleSlow.current()} />
      <SceneWorld particleCount={settings.particles} />
    </Canvas>
  );
}
