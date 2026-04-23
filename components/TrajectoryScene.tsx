"use client";

import * as React from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, Line, Stars, Html } from "@react-three/drei";
import * as THREE from "three";
import { useTheme } from "@mui/material/styles";
import type { TrajectoryData } from "@/lib/trajectory";

type Props = {
  data: TrajectoryData;
  index: number;
};

// Normalize ECI (M50) coordinates into a compact scene around origin.
// Keep an explicit scale so we can convert back for labels if needed.
function useNormalized(data: TrajectoryData) {
  return React.useMemo(() => {
    const { center, radius } = data.bounds;
    const s = 1 / radius; // scene radius ~ 1
    const positions = new Float32Array(data.points.length * 3);
    for (let i = 0; i < data.points.length; i++) {
      const p = data.points[i];
      positions[i * 3 + 0] = (p.x - center[0]) * s;
      positions[i * 3 + 1] = (p.y - center[1]) * s;
      positions[i * 3 + 2] = (p.z - center[2]) * s;
    }
    return { positions, scale: s, center };
  }, [data]);
}

function AxesWithLabels() {
  const theme = useTheme();
  const col = theme.palette.primary.main;
  const len = 1.4;
  const make = (dir: [number, number, number]) =>
    [
      [0, 0, 0],
      dir.map((d) => d * len) as [number, number, number],
    ] as [number, number, number][];
  return (
    <group>
      <Line points={make([1, 0, 0])} color="#ff5577" lineWidth={1.5} />
      <Line points={make([0, 1, 0])} color="#58ffb0" lineWidth={1.5} />
      <Line points={make([0, 0, 1])} color={col} lineWidth={1.5} />
      <Html position={[len, 0, 0]} style={{ color: "#ff5577", fontSize: 12 }}>
        X
      </Html>
      <Html position={[0, len, 0]} style={{ color: "#58ffb0", fontSize: 12 }}>
        Y
      </Html>
      <Html position={[0, 0, len]} style={{ color: col, fontSize: 12 }}>
        Z
      </Html>
    </group>
  );
}

function CameraFit() {
  const { camera } = useThree();
  React.useEffect(() => {
    camera.position.set(2.2, 1.6, 2.4);
    camera.near = 0.01;
    camera.far = 100;
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

export default function TrajectoryScene({ data, index }: Props) {
  const theme = useTheme();
  const { positions } = useNormalized(data);

  const fullPoints = React.useMemo(() => {
    const arr: THREE.Vector3[] = [];
    for (let i = 0; i < positions.length; i += 3) {
      arr.push(
        new THREE.Vector3(positions[i], positions[i + 1], positions[i + 2]),
      );
    }
    return arr;
  }, [positions]);

  const traveled = React.useMemo(
    () => fullPoints.slice(0, Math.max(2, index + 1)),
    [fullPoints, index],
  );

  const current = fullPoints[index] ?? fullPoints[0];
  const start = fullPoints[0];
  const end = fullPoints[fullPoints.length - 1];

  const bg = theme.palette.mode === "dark" ? "#05080f" : "#eaf1f8";

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: 45, position: [2.2, 1.6, 2.4] }}
      style={{ background: bg, width: "100%", height: "100%" }}
    >
      <CameraFit />
      <ambientLight intensity={0.6} />
      <pointLight position={[5, 5, 5]} intensity={1.2} />
      {theme.palette.mode === "dark" && (
        <Stars radius={40} depth={30} count={2500} factor={3} fade speed={0.4} />
      )}

      <AxesWithLabels />

      {/* Full predicted path (dim) */}
      <Line
        points={fullPoints}
        color={theme.palette.primary.main}
        lineWidth={1}
        transparent
        opacity={0.35}
      />
      {/* Traveled path (bright) */}
      <Line
        points={traveled}
        color={theme.palette.secondary.main}
        lineWidth={2.5}
      />

      {/* Start & end markers */}
      <mesh position={start}>
        <sphereGeometry args={[0.015, 16, 16]} />
        <meshStandardMaterial
          color={theme.palette.success.main}
          emissive={theme.palette.success.main}
          emissiveIntensity={0.6}
        />
      </mesh>
      <mesh position={end}>
        <sphereGeometry args={[0.015, 16, 16]} />
        <meshStandardMaterial
          color={theme.palette.error.main}
          emissive={theme.palette.error.main}
          emissiveIntensity={0.6}
        />
      </mesh>

      {/* Current vehicle position */}
      <mesh position={current}>
        <sphereGeometry args={[0.025, 24, 24]} />
        <meshStandardMaterial
          color={theme.palette.error.main}
          emissive={theme.palette.error.main}
          emissiveIntensity={1.2}
        />
      </mesh>

      <OrbitControls
        enableDamping
        dampingFactor={0.08}
        minDistance={0.5}
        maxDistance={15}
      />
    </Canvas>
  );
}
