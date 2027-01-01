import type { ReactNode } from 'react';
import type { DrawingPoint } from '@/lib/cross-section';

const GRASS_HEIGHT = 14;

type SoilLayerCount = 1 | 2 | 3;

interface SceneryFrame {
  width: number;
  height: number;
  ground: number;
  layers?: SoilLayerCount;
}

interface CrossSectionSceneryProps extends SceneryFrame {
  cracks?: boolean;
  cracksWidth?: number;
  children?: ReactNode;
}

interface SoilLayer {
  top: number;
  height: number;
  className: string;
}

const SOIL_SHARES: Record<SoilLayerCount, readonly number[]> = {
  1: [1],
  2: [0.3, 0.7],
  3: [0.25, 0.4, 0.35],
};

const SOIL_CLASSES = ['bg-soil-top', 'bg-soil-middle', 'bg-soil-deep'];

const CRACK_SPACING = 440;
const CRACK_HEIGHT = 80;

export function soilLayers({
  height,
  ground,
  layers = 2,
}: SceneryFrame): SoilLayer[] {
  const soilTop = ground + GRASS_HEIGHT;
  const soilHeight = Math.max(0, height - soilTop);
  const shares = SOIL_SHARES[layers];
  let top = soilTop;
  return shares.map((share, index) => {
    const layer = {
      top,
      height:
        index === shares.length - 1
          ? Math.max(0, soilTop + soilHeight - top)
          : Math.round(soilHeight * share),
      className: SOIL_CLASSES[index] ?? 'bg-soil-deep',
    };
    top += layer.height;
    return layer;
  });
}

function crackedLayer(frame: SceneryFrame): SoilLayer | undefined {
  const layers = soilLayers(frame);
  return layers[Math.min(1, layers.length - 1)];
}

function crackPath(x: number, layer: SoilLayer): string {
  const height = Math.min(CRACK_HEIGHT, layer.height * 0.6);
  const top = layer.top + (layer.height - height) / 2;
  const step = height / 4;
  return [
    `M ${x - 4} ${top}`,
    `L ${x + 6} ${top + step}`,
    `L ${x - 6} ${top + 2 * step}`,
    `L ${x + 6} ${top + 3 * step}`,
    `L ${x} ${top + height}`,
  ].join(' ');
}

function Cracks({ frame, width }: { frame: SceneryFrame; width: number }) {
  const layer = crackedLayer(frame);
  if (layer === undefined || layer.height <= 0) return null;
  const count = 2 * Math.max(1, Math.round(width / CRACK_SPACING));
  return (
    <g data-part="cracks" className="fill-none stroke-foreground">
      {Array.from({ length: count }, (_, index) => (
        <path
          key={index}
          d={crackPath(((index + 0.5) / count) * width, layer)}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      ))}
    </g>
  );
}

export function sceneryPoints(frame: SceneryFrame): { soil: DrawingPoint } {
  const layer = crackedLayer(frame);
  const y = layer === undefined ? frame.height : layer.top + layer.height / 2;
  return { soil: { x: 0.5, y: Math.min(y, frame.height) } };
}

export function CrossSectionScenery({
  cracks = false,
  cracksWidth,
  children,
  ...frame
}: CrossSectionSceneryProps) {
  return (
    <div
      aria-hidden="true"
      data-drawing="scenery"
      className="relative w-full overflow-hidden bg-sky"
      style={{ height: frame.height }}
    >
      <div
        data-part="grass"
        className="absolute inset-x-0 bg-grass"
        style={{ top: frame.ground, height: GRASS_HEIGHT }}
      />
      {soilLayers(frame).map((layer) => (
        <div
          key={layer.className}
          data-part="soil"
          className={`absolute inset-x-0 ${layer.className}`}
          style={{ top: layer.top, height: layer.height }}
        />
      ))}
      <svg
        focusable="false"
        width={frame.width}
        height={frame.height}
        viewBox={`0 0 ${frame.width} ${frame.height}`}
        className="absolute top-0 left-1/2 max-w-none -translate-x-1/2 overflow-visible"
      >
        {cracks && <Cracks frame={frame} width={cracksWidth ?? frame.width} />}
        {children}
      </svg>
    </div>
  );
}
