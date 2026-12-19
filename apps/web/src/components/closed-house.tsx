import {
  type DrawingPoint,
  type Placement,
  placePoint,
  placeTransform,
} from '@/lib/cross-section';

type Storeys = 1 | 2 | 3;

type RoofPitch = 'steep' | 'low';

interface ClosedHouseShape {
  width?: number | undefined;
  storeys?: Storeys | undefined;
  roofPitch?: RoofPitch | undefined;
}

interface ClosedHouseProps extends Placement, ClosedHouseShape {
  facade?: string;
  roof?: string;
  pale?: boolean;
}

type ClosedHousePoint = 'roof' | 'wall' | 'window';

const DEFAULT_WIDTH = 210;
const MIN_WIDTH = 124;
const WIDE_FROM = 178;
const THREE_COLUMNS_FROM = 220;
const GROUND_STOREY = 112;
const UPPER_STOREY = 90;
const ROOF_OVERHANG = 17;
const ROOF_HEIGHT: Record<RoofPitch, number> = { steep: 78, low: 30 };
const WINDOW_SIZE = 36;
const WINDOW_TOP = -92;
const DOOR_WIDTH = 32;

interface Opening {
  x: number;
  y: number;
}

interface Layout {
  half: number;
  wallHeight: number;
  roofHeight: number;
  windows: Opening[];
  door: Opening;
  pointWindow: Opening;
}

function houseWidth(width: number | undefined): number {
  if (width === undefined || !Number.isFinite(width)) return DEFAULT_WIDTH;
  return Math.max(MIN_WIDTH, width);
}

function groundOpenings(half: number, wide: boolean) {
  if (wide) {
    const left = { x: -half + 27, y: WINDOW_TOP };
    const right = { x: half - 27 - WINDOW_SIZE, y: WINDOW_TOP };
    return { windows: [left, right], door: { x: -DOOR_WIDTH / 2, y: -62 } };
  }
  return {
    windows: [{ x: -half + 20, y: WINDOW_TOP }],
    door: { x: half - 20 - DOOR_WIDTH, y: -62 },
  };
}

function upperColumns(half: number): number[] {
  const left = -half + 27;
  const right = half - 27 - WINDOW_SIZE;
  const centre = -WINDOW_SIZE / 2;
  if (2 * half >= THREE_COLUMNS_FROM) return [left, centre, right];
  return 2 * half >= WIDE_FROM ? [left, right] : [centre];
}

function houseLayout({
  width,
  storeys = 1,
  roofPitch = 'steep',
}: ClosedHouseShape): Layout {
  const half = houseWidth(width) / 2;
  const wide = 2 * half >= WIDE_FROM;
  const ground = groundOpenings(half, wide);
  const upper = Array.from({ length: storeys - 1 }, (_, index) =>
    upperColumns(half).map((x) => ({
      x,
      y: WINDOW_TOP - (index + 1) * UPPER_STOREY,
    })),
  ).flat();
  return {
    half,
    wallHeight: GROUND_STOREY + (storeys - 1) * UPPER_STOREY,
    roofHeight: ROOF_HEIGHT[roofPitch],
    windows: [...ground.windows, ...upper],
    door: ground.door,
    pointWindow: ground.windows.at(-1) ?? ground.door,
  };
}

function localPoints(layout: Layout): Record<ClosedHousePoint, DrawingPoint> {
  const centre = WINDOW_SIZE / 2;
  return {
    roof: {
      x: 0,
      y: -layout.wallHeight - Math.round(layout.roofHeight * 0.36),
    },
    wall: { x: -layout.half + 35, y: -26 },
    window: {
      x: layout.pointWindow.x + centre,
      y: layout.pointWindow.y + centre,
    },
  };
}

export function closedHousePoints(
  placement: Placement & ClosedHouseShape,
  frameWidth: number,
): Record<ClosedHousePoint, DrawingPoint> {
  const points = localPoints(houseLayout(placement));
  const place = (local: DrawingPoint) =>
    placePoint(local, placement, frameWidth);
  return {
    roof: place(points.roof),
    wall: place(points.wall),
    window: place(points.window),
  };
}

function Window({ x, y }: Opening) {
  return (
    <rect
      data-part="window"
      x={x}
      y={y}
      width={WINDOW_SIZE}
      height={WINDOW_SIZE}
      strokeWidth={3}
      className="fill-surface-raised stroke-foreground"
    />
  );
}

function roofPoints({ half, wallHeight, roofHeight }: Layout): string {
  const eaves = -wallHeight + 2;
  const reach = half + ROOF_OVERHANG;
  return `${-reach},${eaves} 0,${eaves - roofHeight} ${reach},${eaves}`;
}

export function ClosedHouse({
  facade,
  roof,
  pale = false,
  width,
  storeys,
  roofPitch,
  ...placement
}: ClosedHouseProps) {
  const facadeColor = facade ?? (pale ? 'var(--facade-pale)' : 'var(--facade)');
  const roofColor = roof ?? (pale ? 'var(--roof-pale)' : 'var(--roof)');
  const layout = houseLayout({ width, storeys, roofPitch });
  return (
    <g data-drawing="closed-house" transform={placeTransform(placement)}>
      <rect
        data-part="wall"
        x={-layout.half}
        y={-layout.wallHeight}
        width={2 * layout.half}
        height={layout.wallHeight}
        style={{ fill: facadeColor }}
      />
      <polygon
        data-part="roof"
        points={roofPoints(layout)}
        style={{ fill: roofColor }}
      />
      {layout.windows.map((window) => (
        <Window key={`${window.x} ${window.y}`} {...window} />
      ))}
      <rect
        data-part="door"
        x={layout.door.x}
        y={layout.door.y}
        width={DOOR_WIDTH}
        height={62}
        className="fill-foreground"
      />
    </g>
  );
}
