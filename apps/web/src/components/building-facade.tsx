import { patterns, sizes } from './building-facade.patterns';
import type { DwellingBuildingDetails } from '@house-atlas/shared';
import { useId } from 'react';
import {
  type Placement,
  placePoint,
  placeTransform,
} from '@/lib/cross-section';
import { FlatRoof } from './closed-building';
import { Signpost, signpostPoints } from './signpost';
import { BUILDING } from '@/lib/building-layout';

type Wall = DwellingBuildingDetails['wallMaterials'][number];
type Roof = DwellingBuildingDetails['roofMaterials'][number];
interface Shape extends Placement {
  kind: 'house' | 'building';
  levelCount: number | null;
  groupBuildingCount?: number;
}
interface Props extends Shape {
  constructionYear: number | null;
  wallMaterials: readonly Wall[];
  roofMaterials: readonly Roof[];
}

function layout({ kind, levelCount, groupBuildingCount = 1 }: Shape) {
  const house = kind === 'house';
  const levels = Math.min(
    house ? 3 : 10,
    Math.max(1, levelCount ?? (house ? 2 : 4)),
  );
  const half = house ? 150 : 200;
  const step = house ? 84 : 62;
  const height = levels * step;
  const top = -height - (house ? 72 : BUILDING.roofHeight);
  const neighbours =
    groupBuildingCount > 2
      ? [-2 * half, 2 * half]
      : groupBuildingCount === 2
        ? [-2 * half]
        : [];
  return {
    house,
    half,
    levels,
    step,
    height,
    top,
    neighbours,
    ruler: -half - 26,
    sign: half + 78,
  };
}
type Layout = ReturnType<typeof layout>;

export function buildingFacadePoints(shape: Shape, frameWidth: number) {
  const { house, half, levels, step, height, top, ruler, sign } = layout(shape);
  const point = (x: number, y: number) =>
    placePoint({ x, y }, shape, frameWidth);
  return {
    wall: point(-half + 42, -height / 2),
    roof: point(house ? 84 : 140, (top - height) / 2),
    level: point(0, levels === 1 ? -step / 2 : -step * Math.floor(levels / 2)),
    dwelling: point(house ? 96 : 164, -step / 2),
    ruler: point(ruler, top / 2),
    sign: signpostPoints(
      { ...shape, x: shape.x + sign * (shape.scale ?? 1) },
      frameWidth,
    ).sign,
  };
}

function Section({
  shape,
  material,
}: {
  shape: Layout;
  material: Wall | undefined;
}) {
  const id = useId();
  const name = material === 'millstone' ? 'stone' : material;
  const texture = name === undefined || name === 'other' ? 'plain' : name;
  const { height, half, levels } = shape;
  const edge = Array.from(
    { length: levels * 4 },
    (_, i) =>
      `L${-half + 84 + (i % 2 === 0 ? -8 : 0)} ${-height + ((i + 1) * height) / (levels * 4)}`,
  ).join(' ');
  const seam = `M${-half + 84} ${-height} ${edge}`;
  return (
    <>
      {texture !== 'plain' && (
        <defs>
          <pattern
            id={id}
            width={sizes[texture][0]}
            height={sizes[texture][1]}
            patternUnits="userSpaceOnUse"
          >
            {patterns[texture]}
          </pattern>
        </defs>
      )}
      <path
        data-part="section"
        data-material={texture}
        d={`${seam} H${-half} V${-height}Z`}
        fill={texture === 'plain' ? 'var(--wall-section)' : `url(#${id})`}
      />
      <path d={seam} className="stroke-foreground fill-none" strokeWidth={3} />
    </>
  );
}

function RoofTop({
  shape,
  material,
  pale,
}: {
  shape: Layout;
  material: Roof | undefined;
  pale: boolean;
}) {
  const { house, half, top, height } = shape;
  if (!house) return <FlatRoof height={height} halfWidth={half} />;
  const texture =
    !pale && (material === 'tile' || material === 'slate') ? material : 'plain';
  const color = texture === 'slate' ? 'fill-roof-slate' : 'fill-roof';
  return (
    <g transform={`translate(0 ${top})`}>
      <polygon
        data-part="roof"
        data-material={texture}
        points="-164,72 -126,0 126,0 164,72"
        className={pale ? 'fill-roof-pale' : color}
      />
      {texture !== 'plain' && (
        <path
          data-part="courses"
          d="M-134 16H134 M-144 35H144 M-154 54H154"
          className={texture === 'tile' ? 'stroke-accent' : 'stroke-foreground'}
          strokeWidth={3}
        />
      )}
    </g>
  );
}

function Level({
  shape,
  index,
  pale,
}: {
  shape: Layout;
  index: number;
  pale: boolean;
}) {
  const { house, half, step } = shape;
  const centres = house ? [-4, 96] : [-76, -16, 44, 104, 164];
  const size = house ? 32 : 30;
  return (
    <g data-part="level" transform={`translate(0 ${-index * step})`}>
      {!pale && index > 0 && (
        <path
          d={`M${-half} 0H${half}`}
          className="stroke-foreground"
          strokeWidth={3}
          strokeDasharray="4 7"
        />
      )}
      {centres.map((x, i) =>
        index === 0 && i === (house ? 0 : 2) ? (
          <rect
            key={x}
            x={x - 16}
            y={house ? -64 : -46}
            width={32}
            height={house ? 64 : 46}
            className="fill-foreground"
          />
        ) : (
          <g key={x} transform={`translate(${x} ${-step / 2})`}>
            <rect
              x={-size / 2}
              y={house ? -21 : -15}
              width={size}
              height={house ? 42 : 30}
              className="fill-surface-raised stroke-foreground"
              strokeWidth={3}
            />
            {!house && index > 0 && (
              <path
                d="M-21 19H21"
                className="stroke-foreground"
                strokeWidth={3}
              />
            )}
          </g>
        ),
      )}
    </g>
  );
}

function Front({ shape, details }: { shape: Layout; details?: Props }) {
  const { half, height, top, house, levels } = shape;
  const year = details?.constructionYear;
  return (
    <>
      <rect
        x={-half}
        y={-height}
        width={2 * half}
        height={height}
        className={details ? 'fill-facade' : 'fill-facade-pale'}
      />
      {details && <Section shape={shape} material={details.wallMaterials[0]} />}
      {Array.from({ length: levels }, (_, index) => (
        <Level key={index} index={index} shape={shape} pale={!details} />
      ))}
      <RoofTop
        shape={shape}
        material={details?.roofMaterials[0]}
        pale={!details}
      />
      {year != null && (
        <g
          data-part="plaque"
          transform={`translate(${house ? 28 : 100} ${top + (house ? 32 : 12)})`}
        >
          <rect
            x={-30}
            y={-15}
            width={60}
            height={30}
            className="fill-surface-raised stroke-foreground"
            strokeWidth={3}
          />
          <text
            textAnchor="middle"
            y={6}
            fontSize={18}
            fontWeight={800}
            className="fill-foreground"
          >
            {year}
          </text>
        </g>
      )}
    </>
  );
}

export function BuildingFacade(props: Props) {
  const shape = layout(props);
  const { neighbours, top, ruler, sign } = shape;
  return (
    <g data-drawing="building-facade" transform={placeTransform(props)}>
      {neighbours.map((x) => (
        <g
          key={x}
          data-part="neighbour"
          transform={`translate(${x} 0)`}
          opacity={0.65}
        >
          <Front shape={shape} />
        </g>
      ))}
      <Front shape={shape} details={props} />
      <path
        data-part="ruler"
        transform={`translate(${ruler} 0)`}
        d={`M-12 0H12 M0 0V${top} M-12 ${top}H12`}
        className="stroke-foreground fill-none"
        strokeWidth={4}
      />
      <Signpost x={sign} y={0} />
    </g>
  );
}
