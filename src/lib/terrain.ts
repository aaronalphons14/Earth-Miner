/**
 * Synthetic but realistic open-cast mine DEM.
 *
 * Everything is pure math so it can run during SSR, in a worker, or be swapped
 * for a real DEM raster fetched from the backend later. Coordinates are
 * normalised to [-1, 1] on both axes; elevations are metres above sea level.
 */

export type TerrainMode = "observed" | "reconstructed" | "difference";

export type TerrainConfig = {
  /** Reconstructed (pre-mining) mean surface elevation, in metres. */
  surfaceElevationM: number;
  /** Maximum excavation depth below the reconstructed surface, in metres. */
  maxDepthM: number;
  /** Half-width of the pit in normalised units. */
  pitRadius: number;
  /** Number of visible benches on the pit walls. */
  benches: number;
};

export const defaultTerrainConfig: TerrainConfig = {
  surfaceElevationM: 785.1,
  maxDepthM: 42.8,
  pitRadius: 0.62,
  benches: 7,
};

function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function valueNoise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

function fbm(x: number, y: number) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * valueNoise(x * freq, y * freq);
    freq *= 2.07;
    amp *= 0.5;
  }
  return sum;
}

/** Reconstructed pre-mining surface: rolling terrain with a ridge to the north-west. */
export function reconstructedElevation(x: number, y: number, cfg = defaultTerrainConfig) {
  const rolling = fbm(x * 2.1 + 4.3, y * 2.1 - 1.7) * 26 - 13;
  const ridge = Math.exp(-((x + 1.15) ** 2 + (y + 0.9) ** 2) * 1.3) * 34;
  const dip = Math.sin(x * 1.7 + 0.6) * Math.cos(y * 1.4) * 5;
  return cfg.surfaceElevationM + rolling + ridge + dip;
}

/** Excavation depth (>= 0) below the reconstructed surface at a point. */
export function excavationDepth(x: number, y: number, cfg = defaultTerrainConfig) {
  // Pit centre is offset from the tile centre; the rim is irregular.
  const cx = 0.08;
  const cy = -0.05;
  const dx = x - cx;
  const dy = y - cy;
  const theta = Math.atan2(dy, dx);
  const r = Math.sqrt(dx * dx + dy * dy);

  const lobes =
    1 +
    0.14 * Math.sin(theta * 3 + 0.7) +
    0.09 * Math.sin(theta * 5 - 1.4) +
    0.05 * Math.sin(theta * 8 + 2.1);
  const rim = cfg.pitRadius * lobes;
  if (r >= rim) return 0;

  const t = 1 - r / rim; // 0 at rim, 1 at centre
  // Conical pit with a flatter bottom and a deeper central sump.
  let depth = cfg.maxDepthM * Math.pow(t, 0.72);
  const sump = Math.exp(-((r / (rim * 0.22)) ** 2)) * cfg.maxDepthM * 0.16;
  depth += sump;

  // Terrace the walls into benches; keep the bottom smooth.
  const benchZone = Math.min(1, t / 0.78);
  const step = cfg.maxDepthM / cfg.benches;
  const terraced = Math.round(depth / step) * step;
  depth = depth * (1 - benchZone * 0.75) + terraced * (benchZone * 0.75);

  // Irregular working faces and haul-road notch.
  depth += (fbm(x * 6 + 11, y * 6 - 3) - 0.5) * 3.4 * benchZone;
  const road = Math.exp(-((theta - 1.1) ** 2) / 0.02) * 6 * (1 - t);
  depth -= road;

  return Math.max(0, Math.min(depth, cfg.maxDepthM * 1.18));
}

export function observedElevation(x: number, y: number, cfg = defaultTerrainConfig) {
  return reconstructedElevation(x, y, cfg) - excavationDepth(x, y, cfg);
}

export function elevationFor(mode: TerrainMode, x: number, y: number, cfg = defaultTerrainConfig) {
  if (mode === "reconstructed") return reconstructedElevation(x, y, cfg);
  if (mode === "difference") return cfg.surfaceElevationM - excavationDepth(x, y, cfg);
  return observedElevation(x, y, cfg);
}

export type TerrainGrid = {
  size: number;
  /** Elevation in metres, row-major, length size*size. */
  elevation: Float32Array;
  /** Excavation depth in metres, row-major. */
  depth: Float32Array;
  minElevation: number;
  maxElevation: number;
  maxDepth: number;
};

export function buildGrid(
  size: number,
  mode: TerrainMode,
  cfg = defaultTerrainConfig,
): TerrainGrid {
  const elevation = new Float32Array(size * size);
  const depth = new Float32Array(size * size);
  let min = Infinity;
  let max = -Infinity;
  let maxDepth = 0;

  for (let j = 0; j < size; j++) {
    const y = (j / (size - 1)) * 2 - 1;
    for (let i = 0; i < size; i++) {
      const x = (i / (size - 1)) * 2 - 1;
      const e = elevationFor(mode, x, y, cfg);
      const d = excavationDepth(x, y, cfg);
      const idx = j * size + i;
      elevation[idx] = e;
      depth[idx] = d;
      if (e < min) min = e;
      if (e > max) max = e;
      if (d > maxDepth) maxDepth = d;
    }
  }

  return { size, elevation, depth, minElevation: min, maxElevation: max, maxDepth };
}

/** Elevation profile between two normalised points, for the cross-section tool. */
export function crossSection(
  from: { x: number; y: number },
  to: { x: number; y: number },
  samples = 120,
  cfg = defaultTerrainConfig,
) {
  const points: { t: number; observed: number; reconstructed: number; depth: number }[] = [];
  for (let i = 0; i < samples; i++) {
    const t = i / (samples - 1);
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t;
    const reconstructed = reconstructedElevation(x, y, cfg);
    const depth = excavationDepth(x, y, cfg);
    points.push({ t, observed: reconstructed - depth, reconstructed, depth });
  }
  const depths = points.map((p) => p.depth);
  const excavated = depths.filter((d) => d > 0.2);
  // 1 normalised unit ≈ 620 m of ground distance for this tile.
  const groundDistanceM = Math.hypot(to.x - from.x, to.y - from.y) * 620;
  return {
    points,
    maxDepth: Math.max(...depths),
    meanDepth: excavated.length ? excavated.reduce((a, b) => a + b, 0) / excavated.length : 0,
    distanceM: groundDistanceM,
    pitWidthM: (excavated.length / points.length) * groundDistanceM,
  };
}

/** Deepest point of the pit on a coarse search grid. */
export function deepestPoint(cfg = defaultTerrainConfig) {
  let best = { x: 0, y: 0, depth: 0 };
  const n = 160;
  for (let j = 0; j < n; j++) {
    const y = (j / (n - 1)) * 2 - 1;
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1;
      const d = excavationDepth(x, y, cfg);
      if (d > best.depth) best = { x, y, depth: d };
    }
  }
  return best;
}

/** Rough volume integration over the tile (tile assumed 620 m × 620 m). */
export function estimateVolume(cfg = defaultTerrainConfig, tileMetres = 620) {
  const n = 140;
  const cell = (tileMetres / n) ** 2;
  let volume = 0;
  let affectedCells = 0;
  let depthSum = 0;
  for (let j = 0; j < n; j++) {
    const y = (j / (n - 1)) * 2 - 1;
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1;
      const d = excavationDepth(x, y, cfg);
      if (d > 0.2) {
        volume += d * cell;
        affectedCells++;
        depthSum += d;
      }
    }
  }
  return {
    volumeM3: volume,
    affectedHa: (affectedCells * cell) / 10000,
    meanDepthM: affectedCells ? depthSum / affectedCells : 0,
  };
}
