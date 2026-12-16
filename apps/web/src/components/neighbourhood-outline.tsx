import type { Territory } from '@house-atlas/shared';
import { zoneViewBox } from '@/lib/zone-outline';

interface NeighbourhoodOutlineProps {
  outline: NonNullable<Territory['outline']>;
  code: string;
  name: string;
}

export function NeighbourhoodOutline({
  outline,
  code,
  name,
}: NeighbourhoodOutlineProps) {
  const zone = outline.zones.find((candidate) => candidate.code === code);
  const viewBox = zone === undefined ? null : zoneViewBox(zone.path);
  if (zone === undefined || viewBox === null) return null;
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface-sunken">
      <svg
        role="img"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        className="block h-56 w-full min-[720px]:h-64"
      >
        <title>{`Contour du quartier ${name}`}</title>
        {outline.zones
          .filter((other) => other.code !== code)
          .map((other) => (
            <path
              key={other.code}
              d={other.path}
              className="fill-surface-raised stroke-border"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        <path
          data-zone={code}
          d={zone.path}
          className="fill-accent/15 stroke-accent"
          strokeWidth={3}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
