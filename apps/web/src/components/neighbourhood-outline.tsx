import type { Territory } from '@house-atlas/shared';
import type { ReactNode } from 'react';
import { zoneViewBox } from '@/lib/zone-outline';

interface NeighbourhoodOutlineProps {
  outline: NonNullable<Territory['outline']>;
  code: string;
  name: string;
  baseMap?: ReactNode;
}

export function NeighbourhoodOutline({
  outline,
  code,
  name,
  baseMap,
}: NeighbourhoodOutlineProps) {
  const zone = outline.zones.find((candidate) => candidate.code === code);
  const viewBox = zone === undefined ? null : zoneViewBox(zone.path);
  if (zone === undefined || viewBox === null) return null;
  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-surface-sunken">
      {baseMap}
      <svg
        role="img"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        className="relative block h-56 w-full min-[720px]:h-64"
      >
        <title>{`Contour du quartier ${name}`}</title>
        {outline.zones
          .filter((other) => other.code !== code)
          .map((other) => (
            <path
              key={other.code}
              d={other.path}
              className="fill-none stroke-foreground/40"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        <path
          data-zone={code}
          d={zone.path}
          className="fill-foreground/15 stroke-foreground"
          strokeWidth={3}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
