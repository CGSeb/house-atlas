import { type DrawingPoint, FRAME_WIDTH } from './cross-section';

export type RiskShape = 'water' | 'dam' | 'sign';

export type RisksFrameName = keyof typeof FRAME_WIDTH;

export const MAX_RISKS = 4;

export const RISKS_FRAMES = {
  wide: {
    width: FRAME_WIDTH.wide,
    height: 620,
    ground: 200,
    homeScale: 0.85,
    riskScale: 1,
    markScale: 1,
  },
  phone: {
    width: FRAME_WIDTH.phone,
    height: 350,
    ground: 120,
    homeScale: 0.5,
    riskScale: 0.42,
    markScale: 0.55,
  },
} as const;

export type RisksFrame = (typeof RISKS_FRAMES)[RisksFrameName];

export const GRASS_MIDDLE = 7;

export const DIVIDER = { strokeWidth: 3, gap: 8 } as const;
export const RISK_STROKE = 4;

export const WATER = { halfWidth: 52, depth: 30, wave: 16 } as const;
export const DAM = {
  bottom: 40,
  top: 22,
  height: 120,
  left: -30,
  reservoir: { width: 34, height: 86 },
} as const;
export const SIGN = { post: 70, side: 50 } as const;

const SIGN_HEIGHT = (SIGN.side * Math.sqrt(3)) / 2;

const RISK_POINTS: Record<RiskShape, DrawingPoint> = {
  water: { x: 0, y: WATER.depth / 2 },
  dam: { x: DAM.left + DAM.bottom / 2, y: -DAM.height / 2 },
  sign: { x: 0, y: -SIGN.post - SIGN_HEIGHT / 3 },
};

export function signTriangle(): DrawingPoint[] {
  const base = -SIGN.post;
  return [
    { x: -SIGN.side / 2, y: base },
    { x: 0, y: base - SIGN_HEIGHT },
    { x: SIGN.side / 2, y: base },
  ];
}

export interface RiskSlot {
  shape: RiskShape;
  x: number;
  y: number;
  scale: number;
}

export function riskSlots(
  frame: RisksFrame,
  risks: readonly RiskShape[],
): RiskSlot[] {
  const start = frame.width / 2 + DIVIDER.gap;
  const slot = (frame.width / 2 - DIVIDER.gap) / MAX_RISKS;
  return risks.slice(0, MAX_RISKS).map((shape, index) => ({
    shape,
    x: start + (index + 0.5) * slot,
    y: frame.ground + GRASS_MIDDLE,
    scale: frame.riskScale,
  }));
}

export function riskPoint({ shape, x, y, scale }: RiskSlot): DrawingPoint {
  const local = RISK_POINTS[shape];
  return { x: x + local.x * scale, y: y + local.y * scale };
}

interface Band {
  top: number;
  height: number;
}

const BUBBLES = [
  { dx: 0, r: 6 },
  { dx: 12, r: 8 },
  { dx: -4, r: 11 },
  { dx: 10, r: 9 },
  { dx: 0, r: 7 },
] as const;

export const RADON_POINT_BUBBLE = 3;

export const NOISE_PASTILLE_X = { road: 0.12, rail: 0.46 } as const;

export interface Bubble {
  x: number;
  y: number;
  r: number;
}

export function radonBubbles(
  frame: RisksFrame,
  top: Band,
  clay: Band,
): Bubble[] {
  const x = frame.width / 2 + frame.width * 0.1;
  const start = top.top + top.height * 0.4;
  const end = clay.top + clay.height * 0.8;
  const step = (end - start) / (BUBBLES.length - 1);
  return BUBBLES.map(({ dx, r }, index) => ({
    x: x + dx * frame.markScale,
    y: start + index * step,
    r: r * frame.markScale,
  }));
}

const TRACE = [
  [0, 0],
  [0.3, 0],
  [0.36, -0.6],
  [0.42, 1],
  [0.48, -1],
  [0.54, 0.7],
  [0.6, -0.3],
  [0.64, 0],
  [1, 0],
] as const;

export const SEISMIC_POINT_STEP = 4;

export function seismicTrace(frame: RisksFrame, deep: Band): DrawingPoint[] {
  const half = frame.width / 2;
  const start = half + half * 0.07;
  const length = half * 0.5;
  const middle = deep.top + deep.height / 2;
  const amplitude = Math.min(32 * frame.markScale, deep.height * 0.4);
  return TRACE.map(([along, across]) => ({
    x: start + along * length,
    y: middle + across * amplitude,
  }));
}
