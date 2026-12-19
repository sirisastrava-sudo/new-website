"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { HOME_COLORS, SCENE_SPACING } from "../tokens";
import {
  cameraPoseAt,
  clampProgress,
  easeInOutCubic,
  sceneProgress,
  sceneVisibility,
  type MutableCameraPose,
  type SceneId,
} from "../scroll/sceneTimeline";
import { getProgress } from "../scroll/progressStore";

type OpacityMaterial = THREE.Material & { opacity: number };
type FadedMaterial = {
  material: OpacityMaterial;
  opacity: number;
  transparent: boolean;
  depthWrite: boolean;
};

function isOpacityMaterial(material: THREE.Material): material is OpacityMaterial {
  return "opacity" in material;
}

function ScrollScene({ id, children }: { id: SceneId; children: React.ReactNode }) {
  const scene = useRef<THREE.Group>(null!);
  const materials = useRef<FadedMaterial[]>([]);

  useEffect(() => {
    const faded: FadedMaterial[] = [];
    scene.current.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const meshMaterials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of meshMaterials) {
        if (!isOpacityMaterial(material)) continue;
        faded.push({
          material,
          opacity: material.opacity,
          transparent: material.transparent,
          depthWrite: material.depthWrite,
        });
      }
    });
    materials.current = faded;
    return () => {
      for (const entry of faded) {
        entry.material.opacity = entry.opacity;
        entry.material.transparent = entry.transparent;
        entry.material.depthWrite = entry.depthWrite;
      }
    };
  }, []);

  useFrame(() => {
    const visibility = sceneVisibility(getProgress(), id);
    scene.current.visible = visibility > 0;
    for (const entry of materials.current) {
      const transparent = entry.transparent || visibility < 1;
      if (entry.material.transparent !== transparent) {
        entry.material.transparent = transparent;
        entry.material.needsUpdate = true;
      }
      entry.material.opacity = entry.opacity * visibility;
      entry.material.depthWrite = visibility < 1 ? false : entry.depthWrite;
    }
  });

  return <group ref={scene}>{children}</group>;
}

function Ring({ radius, tube, color, dashed = false }: { radius: number; tube: number; color: string; dashed?: boolean }) {
  if (!dashed) {
    return <mesh><torusGeometry args={[radius, tube, 12, 144]} /><meshStandardMaterial color={color} metalness={0.65} roughness={0.26} /></mesh>;
  }
  return (
    <group>
      {Array.from({ length: 44 }, (_, index) => {
        const angle = (index / 44) * Math.PI * 2;
        return (
          <mesh key={index} position={[Math.cos(angle) * radius, Math.sin(angle) * radius, 0]}>
            <sphereGeometry args={[tube * 1.05, 8, 8]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.22} />
          </mesh>
        );
      })}
    </group>
  );
}

function GlowingNode({ position, color, scale = 0.2 }: { position: [number, number, number]; color: string; scale?: number }) {
  return (
    <mesh position={position} scale={scale}>
      <sphereGeometry args={[1, 24, 24]} />
      <meshPhysicalMaterial color={color} metalness={0.34} roughness={0.18} clearcoat={0.82} />
    </mesh>
  );
}

function Branch({ points, color = HOME_COLORS.green, radius = 0.035 }: { points: [number, number, number][]; color?: string; radius?: number }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    return new THREE.TubeGeometry(curve, 32, radius, 8, false);
  }, [points, radius]);
  return <mesh geometry={geometry}><meshStandardMaterial color={color} metalness={0.48} roughness={0.28} /></mesh>;
}

function TransformWorld({ position }: { position: [number, number, number] }) {
  const orbit = useRef<THREE.Group>(null!);
  const bars = useRef<THREE.Group>(null!);
  useFrame(() => {
    const progress = sceneProgress(getProgress(), "transform");
    orbit.current.rotation.z = progress * 0.12;
    bars.current.scale.y = 1 + Math.sin(progress * Math.PI * 2) * 0.025;
  });
  const satellites: Array<{ position: [number, number, number]; color: string }> = [
    { position: [0, 3.2, 0.1], color: HOME_COLORS.teal },
    { position: [-3.1, 0, 0], color: HOME_COLORS.blue },
    { position: [3.1, 0, 0], color: HOME_COLORS.blue },
    { position: [0, -3.2, 0.1], color: HOME_COLORS.green },
  ];
  return (
    <group position={position} ref={orbit}>
      <Ring radius={3.7} tube={0.025} color={HOME_COLORS.navy} />
      <Ring radius={3.25} tube={0.035} color={HOME_COLORS.gold} dashed />
      <Ring radius={2.75} tube={0.04} color={HOME_COLORS.teal} />
      <mesh><torusGeometry args={[1.42, 0.11, 18, 96]} /><meshPhysicalMaterial color={HOME_COLORS.gold} metalness={0.72} roughness={0.18} clearcoat={1} /></mesh>
      <mesh position={[0, 0, -0.13]}><circleGeometry args={[1.32, 64]} /><meshBasicMaterial color="#ffffff" /></mesh>
      <group ref={bars}>
        {[0.42, 0.7, 0.98].map((height, index) => (
          <mesh key={index} position={[-0.65 + index * 0.55, -0.6 + height / 2, 0.12]}>
            <boxGeometry args={[0.38, height, 0.25]} />
            <meshStandardMaterial color={[HOME_COLORS.blue, HOME_COLORS.teal, HOME_COLORS.navy][index]} metalness={0.38} roughness={0.25} />
          </mesh>
        ))}
      </group>
      <Branch points={[[-0.75, 0.1, 0.16], [-0.05, 0.35, 0.16], [0.55, 0.78, 0.16], [0.9, 1.08, 0.16]]} color={HOME_COLORS.gold} radius={0.055} />
      <mesh position={[0.9, 1.08, 0.16]} rotation={[0, 0, Math.PI / 4]}><coneGeometry args={[0.19, 0.38, 4]} /><meshStandardMaterial color={HOME_COLORS.gold} metalness={0.65} /></mesh>
      {satellites.map((node, index) => (
        <group key={index}>
          <GlowingNode position={node.position} color={node.color} scale={0.47} />
          <mesh position={[node.position[0], node.position[1], 0.42]}><torusGeometry args={[0.55, 0.035, 10, 48]} /><meshStandardMaterial color={HOME_COLORS.gold} metalness={0.55} /></mesh>
        </group>
      ))}
      <GlowingNode position={[-1.85, 1.85, 0.04]} color={HOME_COLORS.gold} scale={0.11} />
      <GlowingNode position={[1.85, -1.85, 0.04]} color={HOME_COLORS.gold} scale={0.11} />
    </group>
  );
}

function ServiceWorld({ position }: { position: [number, number, number] }) {
  const cards = useRef<THREE.Group>(null!);
  const cardColors = [HOME_COLORS.teal, HOME_COLORS.navy, HOME_COLORS.green];
  useFrame(() => {
    const progress = sceneProgress(getProgress(), "services");
    for (let index = 0; index < cardColors.length; index += 1) {
      const card = cards.current.children[index];
      if (!card) continue;
      const enter = easeInOutCubic(clampProgress((progress - index * 0.06) / 0.32));
      card.rotation.y = (index - 1) * 0.16 * (1 - enter);
      card.position.y = (index === 1 ? 0.15 : -0.08) + Math.sin(progress * Math.PI) * 0.1;
    }
  });
  return (
    <group position={position}>
      <group ref={cards}>
        {cardColors.map((color, index) => {
          const x = (index - 1) * 2.45;
          const y = index === 1 ? 0.15 : -0.08;
          return (
              <group key={index} position={[x, y, index === 1 ? 0.15 : 0]}>
                <mesh position={[0, 0, -0.18]}><boxGeometry args={[2, 3.35, 0.22]} /><meshPhysicalMaterial color="#ffffff" metalness={0.12} roughness={0.26} clearcoat={0.7} /></mesh>
                <mesh position={[0, 0.88, -0.02]}><boxGeometry args={[1.25, 0.9, 0.08]} /><meshStandardMaterial color={color} roughness={0.3} /></mesh>
                <mesh position={[0, 1.45, 0.02]}><torusGeometry args={[0.27, 0.07, 12, 32]} /><meshStandardMaterial color={HOME_COLORS.gold} metalness={0.7} roughness={0.2} /></mesh>
                {[0, 1, 2, 3].map((item) => (
                  <group key={item} position={[-0.66 + (item % 2) * 0.78, 0.12 - Math.floor(item / 2) * 0.55, 0.04]}>
                    <mesh><circleGeometry args={[0.075, 20]} /><meshBasicMaterial color={color} /></mesh>
                    <mesh position={[0.34, 0, 0]}><boxGeometry args={[0.42, 0.045, 0.035]} /><meshStandardMaterial color={HOME_COLORS.navy} roughness={0.5} /></mesh>
                  </group>
                ))}
                <mesh position={[0, -1.25, 0.03]}><sphereGeometry args={[0.31, 24, 24]} /><meshStandardMaterial color={color} metalness={0.36} roughness={0.25} /></mesh>
              </group>
          );
        })}
      </group>
      <mesh position={[0, -2.05, 0]}><boxGeometry args={[8.4, 0.62, 0.18]} /><meshPhysicalMaterial color="#fffdf8" metalness={0.15} roughness={0.28} clearcoat={0.7} /></mesh>
      {[-3, -1, 1, 3].map((x, index) => (
        <group key={index} position={[x, -2.05, 0.17]}>
          <mesh><torusGeometry args={[0.17, 0.045, 8, 24]} /><meshStandardMaterial color={[HOME_COLORS.navy, HOME_COLORS.teal, HOME_COLORS.blue, HOME_COLORS.gold][index]} /></mesh>
          <GlowingNode position={[0, 0, 0.04]} scale={0.065} color={HOME_COLORS.gold} />
        </group>
      ))}
    </group>
  );
}

function RolesWorld({ position }: { position: [number, number, number] }) {
  const ring = useRef<THREE.Group>(null!);
  useFrame(({ pointer }, delta) => {
    const progress = sceneProgress(getProgress(), "roles");
    ring.current.rotation.y = THREE.MathUtils.damp(ring.current.rotation.y, pointer.x * 0.08, 3, delta);
    ring.current.rotation.z = progress * 0.08;
  });
  return (
    <group position={position} ref={ring}>
      <mesh><torusGeometry args={[2.05, 0.12, 14, 80, Math.PI * 0.64]} /><meshStandardMaterial color={HOME_COLORS.blue} metalness={0.45} /></mesh>
      <mesh rotation={[0, 0, Math.PI * 0.67]}><torusGeometry args={[2.05, 0.12, 14, 80, Math.PI * 0.64]} /><meshStandardMaterial color={HOME_COLORS.orange} metalness={0.45} /></mesh>
      <mesh rotation={[0, 0, Math.PI * 1.34]}><torusGeometry args={[2.05, 0.12, 14, 80, Math.PI * 0.64]} /><meshStandardMaterial color={HOME_COLORS.green} metalness={0.45} /></mesh>
      <mesh><circleGeometry args={[1.48, 64]} /><meshBasicMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 0, 0.08]}><coneGeometry args={[0.15, 0.52, 4]} /><meshStandardMaterial color={HOME_COLORS.navy} /></mesh>
      <GlowingNode position={[-1.45, 1.45, 0.1]} color={HOME_COLORS.blue} scale={0.2} />
      <GlowingNode position={[1.45, 1.45, 0.1]} color={HOME_COLORS.orange} scale={0.2} />
      <GlowingNode position={[0, -2.03, 0.1]} color={HOME_COLORS.green} scale={0.2} />
      <Branch points={[[0, -1.75, 0], [0, -2.75, 0], [0.28, -3.2, 0]]} color={HOME_COLORS.gold} radius={0.035} />
    </group>
  );
}

function Emblem({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[-0.44, -0.58, 0]} rotation={[0, 0, 0.12]}><boxGeometry args={[0.84, 0.15, 0.14]} /><meshStandardMaterial color={HOME_COLORS.navy} metalness={0.42} roughness={0.28} /></mesh>
      <mesh position={[0.44, -0.58, 0]} rotation={[0, 0, -0.12]}><boxGeometry args={[0.84, 0.15, 0.14]} /><meshStandardMaterial color={HOME_COLORS.teal} metalness={0.42} roughness={0.28} /></mesh>
      <mesh position={[0, -0.5, 0.1]}><torusGeometry args={[0.12, 0.055, 10, 28]} /><meshStandardMaterial color={HOME_COLORS.gold} metalness={0.75} /></mesh>
      <Branch points={[[0, -0.42, 0.02], [0, 0.08, 0.02], [0, 0.65, 0.02], [0, 1.02, 0.02]]} color={HOME_COLORS.gold} radius={0.055} />
      <Branch points={[[0, 0.05, 0.02], [-0.45, 0.38, 0.02], [-0.66, 0.76, 0.02]]} color={HOME_COLORS.teal} radius={0.04} />
      <Branch points={[[0, 0.18, 0.03], [0.48, 0.44, 0.03], [0.68, 0.85, 0.03]]} color={HOME_COLORS.green} radius={0.04} />
      <GlowingNode position={[-0.66, 0.78, 0.06]} color={HOME_COLORS.teal} scale={0.12} />
      <GlowingNode position={[0.68, 0.86, 0.06]} color={HOME_COLORS.green} scale={0.12} />
      <mesh position={[0, 1.12, 0.05]}><sphereGeometry args={[0.25, 20, 20]} /><meshPhysicalMaterial color={HOME_COLORS.gold} metalness={0.38} roughness={0.2} clearcoat={0.8} /></mesh>
      <Ring radius={1.65} tube={0.018} color={HOME_COLORS.gold} />
    </group>
  );
}

function CycleWorld({ position }: { position: [number, number, number] }) {
  const loop = useRef<THREE.Group>(null!);
  const pulse = useRef<THREE.Mesh>(null!);
  useFrame(() => {
    const progress = sceneProgress(getProgress(), "cycle");
    const phase = progress * Math.PI * 2;
    loop.current.rotation.z = progress * Math.PI * 0.08;
    pulse.current.position.set(Math.cos(phase) * 3.05, Math.sin(phase) * 3.05, 0.2);
  });
  const nodes: Array<{ position: [number, number, number]; color: string }> = [
    { position: [0, 2.65, 0], color: HOME_COLORS.blue },
    { position: [2.45, -1.35, 0], color: HOME_COLORS.orange },
    { position: [-2.45, -1.35, 0], color: HOME_COLORS.green },
  ];
  return (
    <group position={position} ref={loop}>
      <Ring radius={3.05} tube={0.035} color={HOME_COLORS.gold} />
      <mesh rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[3.05, 0.035, 8, 96, Math.PI * 0.5]} /><meshStandardMaterial color={HOME_COLORS.teal} /></mesh>
      {nodes.map((node, index) => (
        <group key={index} position={node.position}>
          <mesh><cylinderGeometry args={[0.82, 0.82, 0.18, 48]} /><meshPhysicalMaterial color="#ffffff" metalness={0.12} roughness={0.22} clearcoat={0.9} /></mesh>
          <GlowingNode position={[0, 0, 0.12]} color={node.color} scale={0.3} />
          <mesh position={[0, -1.15, 0]}><coneGeometry args={[0.15, 0.35, 3]} /><meshStandardMaterial color={HOME_COLORS.gold} /></mesh>
        </group>
      ))}
      <Emblem position={[0, 0, 0.2]} scale={0.56} />
      <GlowingNode position={[0, 3.05, 0.08]} color={HOME_COLORS.gold} scale={0.13} />
      <mesh ref={pulse}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshBasicMaterial color={HOME_COLORS.gold} toneMapped={false} />
      </mesh>
    </group>
  );
}

function BrandWorld({ position }: { position: [number, number, number] }) {
  const emblem = useRef<THREE.Group>(null!);
  useFrame(() => {
    const progress = sceneProgress(getProgress(), "brand");
    emblem.current.position.y = Math.sin(progress * Math.PI) * 0.08;
    emblem.current.rotation.y = Math.sin(progress * Math.PI * 2) * 0.035;
  });
  return (
    <group position={position} ref={emblem}>
      <Emblem position={[0, 0.1, 0]} scale={1.25} />
      {Array.from({ length: 20 }, (_, index) => {
        const angle = (index / 20) * Math.PI * 2;
        return (
          <mesh key={index} position={[Math.cos(angle) * 2.35, 0.3 + Math.sin(angle) * 2.35, -0.1]} rotation={[0, 0, angle]}>
            <boxGeometry args={[0.1, index % 2 ? 0.3 : 0.5, 0.06]} />
            <meshBasicMaterial color={HOME_COLORS.gold} />
          </mesh>
        );
      })}
      <Ring radius={2.45} tube={0.018} color={HOME_COLORS.gold} />
    </group>
  );
}

function Atmosphere({ count }: { count: number }) {
  const points = useRef<THREE.Points>(null!);
  const positions = useMemo(() => {
    const values = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      values[index * 3] = ((Math.sin(index * 127.1) * 43758.5453) % 1) * 14;
      values[index * 3 + 1] = ((Math.sin(index * 311.7) * 96321.9123) % 1) * 10;
      values[index * 3 + 2] = -((index * 37.73) % (SCENE_SPACING * 5));
    }
    return values;
  }, [count]);
  useFrame(() => {
    points.current.rotation.z = getProgress() * 0.04;
  });
  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color={HOME_COLORS.gold} size={0.035} sizeAttenuation transparent opacity={0.54} depthWrite={false} />
    </points>
  );
}

export function SceneWorld({ particleCount }: { particleCount: number }) {
  const cameraTarget = useRef(new THREE.Vector3());
  const desiredCamera = useRef(new THREE.Vector3());
  const cameraPose = useRef<MutableCameraPose>({ position: [0, 0, 0], target: [0, 0, 0] });
  const { camera, pointer } = useThree();

  useFrame(() => {
    const pose = cameraPoseAt(getProgress(), cameraPose.current);
    desiredCamera.current.set(pose.position[0] + pointer.x * 0.32, pose.position[1] + pointer.y * 0.24, pose.position[2]);
    cameraTarget.current.set(pose.target[0] + pointer.x * 0.12, pose.target[1] + pointer.y * 0.1, pose.target[2]);
    camera.position.copy(desiredCamera.current);
    camera.lookAt(cameraTarget.current);
  });

  return (
    <>
      <color attach="background" args={[HOME_COLORS.paper]} />
      <fog attach="fog" args={[HOME_COLORS.paper, 9, 57]} />
      <hemisphereLight args={["#ffffff", "#d9e8e4", 2.1]} />
      <directionalLight position={[4, 6, 8]} intensity={3.2} color="#fff8e9" />
      <pointLight position={[-5, 2, 4]} intensity={24} color={HOME_COLORS.teal} distance={14} />
      <pointLight position={[4, -2, -18]} intensity={18} color={HOME_COLORS.gold} distance={16} />
      <Atmosphere count={particleCount} />
      <ScrollScene id="brand"><BrandWorld position={[0, 0, 0]} /></ScrollScene>
      <ScrollScene id="cycle"><CycleWorld position={[0, 0, -SCENE_SPACING]} /></ScrollScene>
      <ScrollScene id="roles"><RolesWorld position={[0, 0, -SCENE_SPACING * 2]} /></ScrollScene>
      <ScrollScene id="services"><ServiceWorld position={[0, 0, -SCENE_SPACING * 3]} /></ScrollScene>
      <ScrollScene id="transform"><TransformWorld position={[0, 0, -SCENE_SPACING * 4]} /></ScrollScene>
    </>
  );
}
