import fs from "node:fs";
import path from "node:path";

export type TrajectoryPoint = {
  t: number; // seconds (mission elapsed from first sample)
  rawT: number; // original time tag (sec)
  x: number; // ft
  y: number; // ft
  z: number; // ft
  vx: number; // ft/s
  vy: number; // ft/s
  vz: number; // ft/s
  speed: number; // ft/s
};

export type TrajectoryData = {
  header: string;
  metaLine: string;
  frame: string; // e.g. M50 FT FPS SEC
  points: TrajectoryPoint[];
  bounds: {
    min: [number, number, number];
    max: [number, number, number];
    center: [number, number, number];
    radius: number;
  };
  speedRange: { min: number; max: number };
  durationSec: number;
};

let cached: TrajectoryData | null = null;

export function loadTrajectory(): TrajectoryData {
  if (cached) return cached;

  const filePath = path.join(process.cwd(), "2026.04.10 - Post-RTC3 to EI");
  const raw = fs.readFileSync(filePath, "utf8");
  const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);

  const header = lines[0] ?? "";
  const metaLine = lines[1] ?? "";
  const frame = metaLine.split(/\s+/).slice(-4).join(" ");

  const points: TrajectoryPoint[] = [];
  for (let i = 2; i < lines.length; i++) {
    const parts = lines[i].trim().split(/\s+/).map(Number);
    if (parts.length < 7 || parts.some((n) => Number.isNaN(n))) continue;
    const [rawT, x, y, z, vx, vy, vz] = parts;
    points.push({
      t: 0,
      rawT,
      x,
      y,
      z,
      vx,
      vy,
      vz,
      speed: Math.hypot(vx, vy, vz),
    });
  }

  if (points.length === 0) {
    throw new Error("No trajectory points parsed");
  }

  const t0 = points[0].rawT;
  for (const p of points) p.t = p.rawT - t0;

  let minX = Infinity,
    minY = Infinity,
    minZ = Infinity;
  let maxX = -Infinity,
    maxY = -Infinity,
    maxZ = -Infinity;
  let minS = Infinity,
    maxS = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.z < minZ) minZ = p.z;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
    if (p.z > maxZ) maxZ = p.z;
    if (p.speed < minS) minS = p.speed;
    if (p.speed > maxS) maxS = p.speed;
  }

  const center: [number, number, number] = [
    (minX + maxX) / 2,
    (minY + maxY) / 2,
    (minZ + maxZ) / 2,
  ];
  const radius =
    Math.max(maxX - minX, maxY - minY, maxZ - minZ) / 2 || 1;

  cached = {
    header,
    metaLine,
    frame,
    points,
    bounds: { min: [minX, minY, minZ], max: [maxX, maxY, maxZ], center, radius },
    speedRange: { min: minS, max: maxS },
    durationSec: points[points.length - 1].t,
  };
  return cached;
}
