import {
  type DrawingPoint,
  type Placement,
  placePoint,
  placeTransform,
} from '@/lib/cross-section';

interface OpenHouseProps extends Placement {
  furniture?: boolean;
}

type OpenHousePoint = 'roof' | 'wall' | 'window' | 'room' | 'floor';

const POINTS: Record<OpenHousePoint, DrawingPoint> = {
  roof: { x: 0, y: -260 },
  wall: { x: -186, y: -60 },
  window: { x: 186, y: -162 },
  room: { x: 0, y: -58 },
  floor: { x: 60, y: -107 },
};

export function openHousePoints(
  placement: Placement,
  frameWidth: number,
): Record<OpenHousePoint, DrawingPoint> {
  const place = (local: DrawingPoint) =>
    placePoint(local, placement, frameWidth);
  return {
    roof: place(POINTS.roof),
    wall: place(POINTS.wall),
    window: place(POINTS.window),
    room: place(POINTS.room),
    floor: place(POINTS.floor),
  };
}

function Shell() {
  return (
    <>
      <polygon
        data-part="roof"
        points="-222,-222 0,-320 222,-222"
        className="fill-roof"
      />
      <polygon points="-150,-230 0,-292 150,-230" className="fill-facade" />
      <rect
        data-part="wall"
        x={-196}
        y={-222}
        width={392}
        height={222}
        className="fill-wall-section"
      />
      <rect
        x={-176}
        y={-206}
        width={352}
        height={196}
        className="fill-foreground"
      />
      <rect
        x={-170}
        y={-200}
        width={340}
        height={186}
        className="fill-surface-raised"
      />
      <rect
        data-part="floor"
        x={-170}
        y={-112}
        width={340}
        height={10}
        className="fill-wall-section"
      />
    </>
  );
}

function Openings() {
  return (
    <>
      <rect
        data-part="window"
        x={-196}
        y={-186}
        width={20}
        height={46}
        className="fill-sky"
      />
      <rect
        data-part="window"
        x={176}
        y={-186}
        width={20}
        height={46}
        className="fill-sky"
      />
      <rect
        data-part="door"
        x={176}
        y={-72}
        width={20}
        height={62}
        className="fill-foreground"
      />
      <path
        data-part="stairs"
        d="M 90 -14 V -30 H 105 V -46 H 120 V -62 H 135 V -78 H 150 V -94 H 165 V -102 H 170 V -14 Z"
        className="fill-surface-sunken"
      />
    </>
  );
}

function Furniture() {
  return (
    <g data-part="furniture">
      <rect
        x={-150}
        y={-152}
        width={10}
        height={50}
        className="fill-foreground"
      />
      <rect
        x={-140}
        y={-132}
        width={80}
        height={30}
        rx={4}
        className="fill-furniture"
      />
      <rect x={20} y={-200} width={2} height={20} className="fill-foreground" />
      <path d="M 7 -168 A 14 14 0 0 1 35 -168 Z" className="fill-insulation" />
      <rect
        x={-150}
        y={-58}
        width={14}
        height={44}
        rx={4}
        className="fill-grass"
      />
      <rect
        x={-150}
        y={-40}
        width={110}
        height={26}
        rx={4}
        className="fill-grass"
      />
    </g>
  );
}

export function OpenHouse({ furniture = true, ...placement }: OpenHouseProps) {
  return (
    <g data-drawing="open-house" transform={placeTransform(placement)}>
      <Shell />
      <Openings />
      {furniture && <Furniture />}
      <rect
        x={-200}
        y={-12}
        width={400}
        height={12}
        className="fill-wall-section"
      />
    </g>
  );
}
