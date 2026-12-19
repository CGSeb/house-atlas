import {
  type DrawingPoint,
  type Placement,
  placePoint,
  placeTransform,
} from '@/lib/cross-section';

interface ClosedHouseProps extends Placement {
  facade?: string;
  roof?: string;
  pale?: boolean;
}

type ClosedHousePoint = 'roof' | 'wall' | 'window';

const POINTS: Record<ClosedHousePoint, DrawingPoint> = {
  roof: { x: 0, y: -140 },
  wall: { x: -70, y: -26 },
  window: { x: 60, y: -74 },
};

export function closedHousePoints(
  placement: Placement,
  frameWidth: number,
): Record<ClosedHousePoint, DrawingPoint> {
  const place = (local: DrawingPoint) =>
    placePoint(local, placement, frameWidth);
  return {
    roof: place(POINTS.roof),
    wall: place(POINTS.wall),
    window: place(POINTS.window),
  };
}

function Window({ x }: { x: number }) {
  return (
    <rect
      data-part="window"
      x={x}
      y={-92}
      width={36}
      height={36}
      strokeWidth={3}
      className="fill-surface-raised stroke-foreground"
    />
  );
}

export function ClosedHouse({
  facade,
  roof,
  pale = false,
  ...placement
}: ClosedHouseProps) {
  const facadeColor = facade ?? (pale ? 'var(--facade-pale)' : 'var(--facade)');
  const roofColor = roof ?? (pale ? 'var(--roof-pale)' : 'var(--roof)');
  return (
    <g data-drawing="closed-house" transform={placeTransform(placement)}>
      <rect
        data-part="wall"
        x={-105}
        y={-112}
        width={210}
        height={112}
        style={{ fill: facadeColor }}
      />
      <polygon
        data-part="roof"
        points="-122,-110 0,-188 122,-110"
        style={{ fill: roofColor }}
      />
      <Window x={-78} />
      <Window x={42} />
      <rect
        data-part="door"
        x={-16}
        y={-62}
        width={32}
        height={62}
        className="fill-foreground"
      />
    </g>
  );
}
