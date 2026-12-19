import { BASEMENT, parkingGrid, svgNumber } from '@/lib/building-layout';

const CAR = { width: 56, height: 34 };
const CAR_COLORS = ['fill-roof', 'fill-grass', 'fill-water', 'fill-foreground'];

function Car({ colorClass }: { colorClass: string }) {
  return (
    <g data-part="car">
      <polygon points="-12,-16 -6,-25 9,-25 15,-16" className={colorClass} />
      <rect
        x={-22}
        y={-17}
        width={44}
        height={11}
        rx={3}
        className={colorClass}
      />
      <circle cx={-12} cy={-6} r={5} className="fill-foreground" />
      <circle cx={12} cy={-6} r={5} className="fill-foreground" />
      <circle cx={-12} cy={-6} r={2} className="fill-surface-raised" />
      <circle cx={12} cy={-6} r={2} className="fill-surface-raised" />
    </g>
  );
}

function placeOrigin(index: number, columns: number, rows: number) {
  const left = -BASEMENT.halfWidth + BASEMENT.wall;
  const top = BASEMENT.top + BASEMENT.wall;
  const width = (2 * (BASEMENT.halfWidth - BASEMENT.wall)) / columns;
  const height = (BASEMENT.height - 2 * BASEMENT.wall) / rows;
  return {
    x: left + (index % columns) * width,
    y: top + Math.floor(index / columns) * height,
    width,
    height,
  };
}

function ParkingPlace({
  index,
  columns,
  rows,
}: {
  index: number;
  columns: number;
  rows: number;
}) {
  const { x, y, width, height } = placeOrigin(index, columns, rows);
  const scale = Math.min(width / CAR.width, height / CAR.height);
  return (
    <g data-part="parking-place">
      <rect
        x={x + 1}
        y={svgNumber(y + height - CAR.height * scale)}
        width={2}
        height={svgNumber(CAR.height * scale)}
        className="fill-wall-section"
      />
      <g
        transform={`translate(${svgNumber(x + width / 2)} ${svgNumber(y + height - 4)}) scale(${svgNumber(scale)})`}
      >
        <Car
          colorClass={
            CAR_COLORS[index % CAR_COLORS.length] ?? 'fill-foreground'
          }
        />
      </g>
    </g>
  );
}

export function BuildingBasement({ parking }: { parking: number }) {
  const { places, columns, rows } = parkingGrid(parking);
  return (
    <g data-part="basement">
      <rect
        x={-BASEMENT.halfWidth}
        y={BASEMENT.top}
        width={2 * BASEMENT.halfWidth}
        height={BASEMENT.height}
        className="fill-wall-section"
      />
      <rect
        x={-BASEMENT.halfWidth + BASEMENT.wall}
        y={BASEMENT.top + BASEMENT.wall}
        width={2 * (BASEMENT.halfWidth - BASEMENT.wall)}
        height={BASEMENT.height - 2 * BASEMENT.wall}
        className="fill-surface-sunken"
      />
      {Array.from({ length: places }, (_, index) => (
        <ParkingPlace key={index} index={index} columns={columns} rows={rows} />
      ))}
    </g>
  );
}
