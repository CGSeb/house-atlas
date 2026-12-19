import type { ComponentType } from 'react';
import { type DrawingPoint, placeTransform } from '@/lib/cross-section';
import {
  DAM,
  DIVIDER,
  GRASS_MIDDLE,
  RISK_STROKE,
  RADON_POINT_BUBBLE,
  RISKS_FRAMES,
  type RiskShape,
  type RiskSlot,
  type RisksFrame,
  type RisksFrameName,
  SEISMIC_POINT_STEP,
  SIGN,
  WATER,
  radonBubbles,
  riskPoint,
  riskSlots,
  seismicTrace,
  signTriangle,
} from '@/lib/risks-layout';
import { ClosedBuilding } from './closed-building';
import { ClosedHouse } from './closed-house';
import {
  CrossSectionScenery,
  sceneryPoints,
  soilLayers,
} from './cross-section-scenery';

type RisksHome = 'house' | 'building';

interface RisksDrawingShape {
  frame: RisksFrameName;
  risks: readonly RiskShape[];
}

interface RisksDrawingProps extends RisksDrawingShape {
  home: RisksHome;
  cracks: boolean;
}

interface RisksDrawingPoints {
  clay: DrawingPoint;
  risks: DrawingPoint[];
  radon: DrawingPoint;
  seismic: DrawingPoint;
  grass: DrawingPoint | null;
}

const BUILDING_SCALE = 0.85;

const scenery = (frame: RisksFrame) => ({
  width: frame.width,
  height: frame.height,
  ground: frame.ground,
  layers: 3 as const,
});

function soilBands(frame: RisksFrame) {
  const [top, clay, deep] = soilLayers(scenery(frame));
  const empty = { top: frame.height, height: 0 };
  return { top: top ?? empty, clay: clay ?? empty, deep: deep ?? empty };
}

function marks(frame: RisksFrame) {
  const { top, clay, deep } = soilBands(frame);
  return {
    bubbles: radonBubbles(frame, top, clay),
    trace: seismicTrace(frame, deep),
    middle: deep.top + deep.height / 2,
  };
}

const share =
  (frame: RisksFrame) =>
  ({ x, y }: DrawingPoint): DrawingPoint => ({ x: x / frame.width, y });

export function risksDrawingPoints({
  frame: name,
  risks,
}: RisksDrawingShape): RisksDrawingPoints {
  const frame = RISKS_FRAMES[name];
  const place = share(frame);
  const { bubbles, trace, middle } = marks(frame);
  const slots = riskSlots(frame, risks);
  const bubble = bubbles[RADON_POINT_BUBBLE] ?? { x: frame.width, y: middle };
  const step = trace[SEISMIC_POINT_STEP] ?? { x: frame.width, y: middle };
  return {
    clay: { x: 0.25, y: sceneryPoints(scenery(frame)).soil.y },
    risks: slots.map((slot) => place(riskPoint(slot))),
    radon: place(bubble),
    seismic: place({ x: step.x, y: middle }),
    grass:
      slots.length === 0 ? { x: 0.75, y: frame.ground + GRASS_MIDDLE } : null,
  };
}

const svgPoints = (points: readonly DrawingPoint[]): string =>
  points.map(({ x, y }) => `${x},${y}`).join(' ');

function Water() {
  const { halfWidth, depth, wave } = WATER;
  const crest = -wave;
  return (
    <>
      <path
        d={`M ${-halfWidth} 0 Q 0 ${2 * depth} ${halfWidth} 0 Z`}
        className="fill-water"
      />
      <path
        d={`M ${-halfWidth} ${crest} q 13 -6 26 0 t 26 0 t 26 0 t 26 0`}
        strokeWidth={RISK_STROKE}
        strokeDasharray="12 8"
        className="fill-none stroke-water"
      />
    </>
  );
}

function Dam() {
  const { bottom, top, height, left, reservoir } = DAM;
  const right = left + bottom;
  return (
    <>
      <rect
        x={right - 2}
        y={-reservoir.height}
        width={reservoir.width}
        height={reservoir.height}
        className="fill-water"
      />
      <polygon
        points={svgPoints([
          { x: left, y: 0 },
          { x: left + (bottom - top) / 2, y: -height },
          { x: right - (bottom - top) / 2, y: -height },
          { x: right, y: 0 },
        ])}
        strokeWidth={3}
        strokeLinejoin="round"
        className="fill-wall-section stroke-foreground"
      />
    </>
  );
}

function WarningSign() {
  const base = -SIGN.post;
  return (
    <>
      <rect
        x={-2}
        y={base}
        width={4}
        height={SIGN.post}
        className="fill-foreground"
      />
      <polygon
        points={svgPoints(signTriangle())}
        strokeWidth={RISK_STROKE}
        strokeLinejoin="round"
        className="fill-warning-surface stroke-foreground"
      />
      <rect
        x={-2}
        y={base - 30}
        width={4}
        height={14}
        className="fill-foreground"
      />
      <circle cx={0} cy={base - 9} r={2.5} className="fill-foreground" />
    </>
  );
}

const RISK_DRAWINGS: Record<RiskShape, ComponentType> = {
  water: Water,
  dam: Dam,
  sign: WarningSign,
};

function Risk(slot: RiskSlot) {
  const Shape = RISK_DRAWINGS[slot.shape];
  return (
    <g data-part="risk" data-risk={slot.shape} transform={placeTransform(slot)}>
      <Shape />
    </g>
  );
}

function Commune({ frame }: { frame: RisksFrame }) {
  const { bubbles, trace } = marks(frame);
  return (
    <>
      <g data-part="radon" className="fill-none stroke-surface-raised">
        {bubbles.map(({ x, y, r }) => (
          <circle key={y} cx={x} cy={y} r={r} strokeWidth={3} />
        ))}
      </g>
      <polyline
        data-part="seismic"
        points={svgPoints(trace)}
        strokeWidth={4}
        strokeLinejoin="round"
        className="fill-none stroke-surface-raised"
      />
    </>
  );
}

function Home({ home, frame }: { home: RisksHome; frame: RisksFrame }) {
  const placement = {
    x: frame.width / 4,
    y: frame.ground + GRASS_MIDDLE,
    scale: frame.homeScale,
  };
  return home === 'house' ? (
    <ClosedHouse {...placement} />
  ) : (
    <ClosedBuilding {...placement} scale={frame.homeScale * BUILDING_SCALE} />
  );
}

export function RisksDrawing({
  frame: name,
  home,
  cracks,
  risks,
}: RisksDrawingProps) {
  const frame = RISKS_FRAMES[name];
  return (
    <CrossSectionScenery
      {...scenery(frame)}
      cracks={cracks}
      cracksWidth={frame.width / 2}
    >
      <Home home={home} frame={frame} />
      <line
        data-part="divider"
        x1={frame.width / 2}
        y1={0}
        x2={frame.width / 2}
        y2={frame.height}
        strokeWidth={DIVIDER.strokeWidth}
        strokeDasharray="10 8"
        className="stroke-foreground"
      />
      {riskSlots(frame, risks).map((slot) => (
        <Risk key={slot.x} {...slot} />
      ))}
      <Commune frame={frame} />
    </CrossSectionScenery>
  );
}
