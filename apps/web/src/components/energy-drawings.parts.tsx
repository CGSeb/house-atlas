import type { INSULATION_QUALITIES } from '@house-atlas/shared';
type Quality = (typeof INSULATION_QUALITIES)[number];
export type Insulation = Record<'roof' | 'walls' | 'floor', Quality | null>;
const thickness = { insufficient: 3, average: 6, good: 9, veryGood: 12 };

export function Layer({
  surface,
  insulation,
  d,
  outline,
}: {
  surface: keyof Insulation;
  insulation: Insulation;
  d: string;
  outline: string;
}) {
  const quality = insulation[surface];
  return (
    <path
      data-insulation={surface}
      d={quality === null ? outline : d}
      fill="none"
      strokeWidth={quality === null ? 1 : thickness[quality]}
      strokeDasharray={quality === null ? '4 3' : undefined}
      className={quality === null ? 'stroke-muted' : 'stroke-insulation'}
    />
  );
}

export function WindowPane({
  x,
  y,
  height,
}: {
  x: number;
  y: number;
  height: number;
}) {
  return (
    <g data-part="window" transform={`translate(${x} ${y})`}>
      <rect width={28} height={height} className="fill-surface-raised" />
      <path
        d={`M7 0v${height} M20 0v${height}`}
        strokeWidth={4}
        className="stroke-water"
      />
    </g>
  );
}

export function Vent({
  x,
  y,
  length,
}: {
  x: number;
  y: number;
  length: number;
}) {
  return (
    <g data-part="ventilation" transform={`translate(${x} ${y})`}>
      <path
        d={`M0 0v${length}`}
        strokeWidth={10}
        className="stroke-surface-raised"
      />
      <path
        d={`M0 0v${length}`}
        strokeWidth={5}
        className="stroke-wall-section"
      />
      <path
        d="M-12 0H12"
        strokeLinecap="round"
        strokeWidth={6}
        className="stroke-foreground"
      />
    </g>
  );
}

export function Radiator({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) {
  return (
    <path
      data-part="radiator"
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M-20 -15v30 M-10 -15v30 M0 -15v30 M10 -15v30 M20 -15v30"
      className="stroke-roof"
      strokeWidth={6}
    />
  );
}

export function HouseHeating() {
  return (
    <>
      <Radiator x={-122} y={-136} />
      <Radiator x={54} y={-136} />
      <Radiator x={-122} y={-40} />
      <path
        d="M40 -125V-85 M32 -40V-20H-125V-30"
        className="stroke-roof"
        fill="none"
        strokeWidth={3}
      />
      <g data-part="boiler">
        <rect
          x={16}
          y={-90}
          width={46}
          height={58}
          strokeWidth={3}
          className="fill-surface-raised stroke-foreground"
        />
        <path d="M39 -46Q28 -50 39 -71Q50 -50 39 -46" className="fill-roof" />
      </g>
    </>
  );
}
