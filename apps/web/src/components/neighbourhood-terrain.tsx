import type { DrawingPoint } from '@/lib/cross-section';
import {
  TERRAIN_BUILDING,
  TERRAIN_DEPTH,
  TERRAIN_FRAME,
  TERRAIN_HOUSE,
  terrainLayout,
} from '@/lib/terrain-layout';
import type { Ring } from '@/lib/terrain-shape';

interface NeighbourhoodTerrainProps {
  path: string | null;
}

const point = ({ x, y }: DrawingPoint): string =>
  `${x.toFixed(1)} ${y.toFixed(1)}`;

function ringPath(ring: Ring, drop = 0): string {
  const [first, ...rest] = ring.map(({ x, y }) => point({ x, y: y + drop }));
  return `M ${first ?? ''} L ${rest.join(' ')} Z`;
}

const piecePath = (piece: readonly Ring[], drop = 0): string =>
  piece.map((ring) => ringPath(ring, drop)).join(' ');

function sweepPath(piece: readonly Ring[], from: number, to: number): string {
  return piece
    .flatMap((ring) =>
      ring.map((point, index) => {
        const next = ring[(index + 1) % ring.length] ?? point;
        const [start, end] = point.x <= next.x ? [point, next] : [next, point];
        return ringPath([
          { x: start.x, y: start.y + from },
          { x: end.x, y: end.y + from },
          { x: end.x, y: end.y + to },
          { x: start.x, y: start.y + to },
        ]);
      }),
    )
    .join(' ');
}

function House({ x, y }: DrawingPoint) {
  const { halfWidth, wall, roof } = TERRAIN_HOUSE;
  return (
    <g data-part="house" data-x={x} data-y={y}>
      <rect
        x={x - halfWidth + 2}
        y={y - wall}
        width={2 * halfWidth - 4}
        height={wall}
        strokeWidth={1.5}
        className="fill-surface-raised stroke-foreground"
      />
      <polygon
        points={`${point({ x: x - halfWidth, y: y - wall + 1 })} ${point({ x, y: y - wall - roof })} ${point({ x: x + halfWidth, y: y - wall + 1 })}`}
        className="fill-roof"
      />
    </g>
  );
}

function Building({ x, y }: DrawingPoint) {
  const { halfWidth, height } = TERRAIN_BUILDING;
  return (
    <g data-part="building" data-x={x} data-y={y}>
      <rect
        x={x - halfWidth}
        y={y - height}
        width={2 * halfWidth}
        height={height}
        strokeWidth={1.5}
        className="fill-facade stroke-foreground"
      />
      {[-5, 5].flatMap((dx) =>
        [-22, -12].map((dy) => (
          <rect
            key={`${dx} ${dy}`}
            x={x + dx - 2.5}
            y={y + dy}
            width={5}
            height={5}
            className="fill-foreground"
          />
        )),
      )}
    </g>
  );
}

export function NeighbourhoodTerrain({ path }: NeighbourhoodTerrainProps) {
  const { piece, houses, building } = terrainLayout(path);
  const pieces = [
    ...houses.map((spot) => ({ spot, isBuilding: false })),
    { spot: building, isBuilding: true },
  ].sort((first, second) => first.spot.y - second.spot.y);
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-drawing="terrain"
      viewBox={`0 0 ${TERRAIN_FRAME.width} ${TERRAIN_FRAME.height}`}
      className="block h-auto w-full"
    >
      <path
        d={piecePath(piece, TERRAIN_DEPTH.soil)}
        fillRule="evenodd"
        strokeWidth={3}
        strokeLinejoin="round"
        className="fill-soil-middle stroke-foreground"
      />
      <path
        data-part="soil"
        d={sweepPath(piece, TERRAIN_DEPTH.grass, TERRAIN_DEPTH.soil)}
        strokeWidth={1}
        className="fill-soil-middle stroke-soil-middle"
      />
      <path
        data-part="grass"
        d={sweepPath(piece, 0, TERRAIN_DEPTH.grass)}
        strokeWidth={1}
        className="fill-grass stroke-grass"
      />
      <path
        data-part="ground"
        d={piecePath(piece)}
        fillRule="evenodd"
        strokeWidth={3}
        strokeLinejoin="round"
        className="fill-lawn stroke-foreground"
      />
      {pieces.map(({ spot, isBuilding }) =>
        isBuilding ? (
          <Building key="building" {...spot} />
        ) : (
          <House key={point(spot)} {...spot} />
        ),
      )}
    </svg>
  );
}
