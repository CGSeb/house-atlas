import {
  FRAME_WIDTH,
  placePoint,
  placeTransform,
  type DrawingPoint,
} from '@/lib/cross-section';
import { ClosedBuilding } from './closed-building';
import { ClosedHouse } from './closed-house';
import { CrossSectionScenery } from './cross-section-scenery';

interface Shape {
  phone: boolean;
  building: 'house' | 'building';
}

interface Props extends Shape {
  pipeDashed: boolean;
  signDashed: boolean;
}

function layout({ phone, building }: Shape) {
  const house = building === 'house';
  return {
    width: phone ? FRAME_WIDTH.phone : FRAME_WIDTH.wide,
    height: phone ? 400 : 620,
    origin: phone
      ? { x: 159, y: 130, scale: 0.6 }
      : { x: 600, y: 230, scale: 1 },
    sign: phone ? -215 : -307,
    pipe: phone ? 315 : 420,
    well: phone ? 283 : 280,
    wall: house ? 105 : 136,
    roof: house ? { x: 60, y: -151 } : { x: 60, y: -177 },
  };
}

export function renovationPoints(shape: Shape) {
  const { width, origin, sign, pipe, well, roof } = layout(shape);
  const place = (point: DrawingPoint) => placePoint(point, origin, width);
  return {
    roof: place(roof),
    probe: place({ x: -38, y: 162 }),
    wells: place({ x: well, y: 270 }),
    pipe: place({ x: pipe + 20, y: 77 }),
    sign: place({ x: sign, y: -88 }),
  };
}

function Collectors({ roof, house }: { roof: DrawingPoint; house: boolean }) {
  return (
    <>
      <path
        d={`M${roof.x} ${roof.y} V-42`}
        className="stroke-roof"
        strokeWidth={4}
      />
      <g transform={`translate(${roof.x} ${roof.y}) rotate(${house ? 32 : 0})`}>
        {[-60, -30, 0, 30].map((x) => (
          <rect
            data-part="collector"
            key={x}
            x={x}
            y={-8}
            width={28}
            height={16}
            className="fill-foreground"
          />
        ))}
      </g>
    </>
  );
}

function Groundwater({ wall, well }: { wall: number; well: number }) {
  return (
    <>
      <path
        data-part="water"
        className="fill-water"
        d="M-2000 230 H-640 Q-250 250 0 235 T640 230 H2000 V342 H640 Q320 332 0 347 T-640 342 H-2000 Z"
      />
      <g
        className="fill-none stroke-water"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={`M${wall} -24 H${well} V0 M160 -24 V0`} strokeWidth={6} />
        {[160, well].map((x) => (
          <g key={x} data-part="well">
            <path
              d={`M${x} 0 V290`}
              strokeWidth={16}
              className="stroke-surface-raised"
            />
            <path d={`M${x} 0 V286`} strokeWidth={8} />
          </g>
        ))}
        <path
          d={`M180 300 H${well - 24} l-15 -10 m15 10 l-15 10`}
          strokeWidth={4}
          className="stroke-surface-raised"
        />
      </g>
    </>
  );
}

export function RenovationSubsoil({ pipeDashed, signDashed, ...shape }: Props) {
  const { width, height, origin, sign, pipe, well, wall, roof } = layout(shape);
  const house = shape.building === 'house';
  return (
    <CrossSectionScenery
      width={width}
      height={height}
      ground={origin.y}
      layers={3}
    >
      <g transform={placeTransform(origin)}>
        {house ? (
          <ClosedHouse x={0} y={0} />
        ) : (
          <ClosedBuilding x={0} y={0} scale={0.85} />
        )}
        <Collectors roof={roof} house={house} />
        <Groundwater wall={wall} well={well} />
        <path
          data-part="probe"
          d="M-50 0 V196 a12 12 0 0 0 24 0 V0"
          strokeWidth={6}
          strokeLinecap="round"
          className="fill-none stroke-insulation"
        />
        <g
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="fill-none stroke-foreground"
        >
          <path d={`M${sign} 0 V-88`} />
          <rect
            data-part="sign"
            x={sign - 41}
            y={-110}
            width={82}
            height={44}
            strokeDasharray={signDashed ? '9 8' : undefined}
          />
          <path
            data-part="pipe"
            d={`M2000 60 H${pipe} V94 H2000`}
            className="stroke-surface-raised"
            strokeDasharray={pipeDashed ? '12 10' : undefined}
          />
        </g>
      </g>
    </CrossSectionScenery>
  );
}
