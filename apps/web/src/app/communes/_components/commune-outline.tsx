import type { Territory } from '@house-atlas/shared';
import type { ReactNode } from 'react';
import { joinedPath, zoneViewBox } from '@/lib/zone-outline';
import { communeCodeOf, zonesOf } from '../_lib/commune-zones';

type Outline = NonNullable<Territory['outline']>;

interface CommuneOutlineProps {
  outline: Outline;
  code: string;
  name: string;
  baseMap?: ReactNode;
}

interface CommuneShape {
  code: string;
  path: string;
}

const MASK_MARGIN = 2;

function neighbourCommunes(code: string, outline: Outline): CommuneShape[] {
  const codes = new Set(outline.zones.map(communeCodeOf));
  codes.delete(code);
  return [...codes].map((other) => ({
    code: other,
    path: joinedPath(zonesOf(other, outline.zones)),
  }));
}

const maskId = (code: string): string => `commune-outside-${code}`;

function maskRegion(viewBox: string) {
  const [x = 0, y = 0, width = 0, height = 0] = viewBox.split(' ').map(Number);
  const margin = Math.max(width, height) * MASK_MARGIN;
  return {
    x: x - margin,
    y: y - margin,
    width: width + 2 * margin,
    height: height + 2 * margin,
  };
}

function OutsideMask({
  shape,
  region,
}: {
  shape: CommuneShape;
  region: ReturnType<typeof maskRegion>;
}) {
  return (
    <mask id={maskId(shape.code)} maskUnits="userSpaceOnUse" {...region}>
      <rect {...region} fill="white" />
      <path d={shape.path} fill="black" />
    </mask>
  );
}

function OuterLine({
  shape,
  className,
  width,
}: {
  shape: CommuneShape;
  className: string;
  width: number;
}) {
  return (
    <path
      data-commune={shape.code}
      d={shape.path}
      mask={`url(#${maskId(shape.code)})`}
      className={`fill-none ${className}`}
      strokeWidth={width * 2}
      strokeLinejoin="round"
      vectorEffect="non-scaling-stroke"
    />
  );
}

export function CommuneOutline({
  outline,
  code,
  name,
  baseMap,
}: CommuneOutlineProps) {
  const zones = zonesOf(code, outline.zones);
  const commune = { code, path: joinedPath(zones) };
  const viewBox = zoneViewBox(commune.path);
  if (viewBox === null) return null;
  const region = maskRegion(viewBox);
  const neighbours = neighbourCommunes(code, outline);
  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-surface-sunken">
      {baseMap}
      <svg
        role="img"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        className="relative block h-56 w-full min-[720px]:h-64"
      >
        <title>{`Contour de la commune ${name}`}</title>
        <defs>
          {[commune, ...neighbours].map((shape) => (
            <OutsideMask key={shape.code} shape={shape} region={region} />
          ))}
        </defs>
        {neighbours.map((shape) => (
          <OuterLine
            key={shape.code}
            shape={shape}
            className="stroke-foreground/40"
            width={1}
          />
        ))}
        <path d={commune.path} className="fill-foreground/15" />
        {zones.map((zone) => (
          <path
            key={zone.code}
            data-zone={zone.code}
            d={zone.path}
            className="fill-none stroke-foreground/60"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <OuterLine shape={commune} className="stroke-foreground" width={3} />
      </svg>
    </div>
  );
}
