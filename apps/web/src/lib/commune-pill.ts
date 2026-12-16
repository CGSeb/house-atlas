import type { ExpressionSpecification } from 'maplibre-gl';

export const COMMUNE_COLOR = '#1d4ed8';

const PILL_PREFIX = 'commune-pill';
const PILL_ID = /^commune-pill:([01]):(.+)$/;
const FONT_SIZE = 13;
const PADDING_X = 8;
const HEIGHT = 24;
const BORDER = 1.5;
const FALLBACK_SURFACE = '#ffffff';

export interface PillImage {
  data: ImageData;
  pixelRatio: number;
}

interface Pill {
  name: string;
  selected: boolean;
}

export function pillOfImageId(id: string): Pill | null {
  const match = PILL_ID.exec(id);
  if (match === null) return null;
  const [, selected, name = ''] = match;
  return { name, selected: selected === '1' };
}

export function pillImageExpression(
  selectedCode: string | null,
): ExpressionSpecification {
  const imageOf = (selected: boolean): ExpressionSpecification => [
    'concat',
    `${PILL_PREFIX}:${selected ? 1 : 0}:`,
    ['get', 'name'],
  ];
  return [
    'case',
    ['==', ['get', 'code'], selectedCode ?? ''],
    imageOf(true),
    imageOf(false),
  ];
}

function surfaceColor(): string {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue('--surface-raised')
    .trim();
  return value === '' ? FALLBACK_SURFACE : value;
}

function fontOf(ratio: number): string {
  const family = getComputedStyle(document.body).fontFamily || 'sans-serif';
  return `600 ${FONT_SIZE * ratio}px ${family}`;
}

function drawPill(
  context: CanvasRenderingContext2D,
  { name, selected }: Pill,
  ratio: number,
): void {
  const { width, height } = context.canvas;
  const surface = surfaceColor();
  const border = BORDER * ratio;
  context.beginPath();
  context.roundRect(
    border / 2,
    border / 2,
    width - border,
    height - border,
    height / 2,
  );
  context.fillStyle = selected ? COMMUNE_COLOR : surface;
  context.fill();
  context.lineWidth = border;
  context.strokeStyle = COMMUNE_COLOR;
  context.stroke();
  context.font = fontOf(ratio);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = selected ? surface : COMMUNE_COLOR;
  context.fillText(name, width / 2, height / 2);
}

export function pillImage(pill: Pill): PillImage | null {
  const ratio = window.devicePixelRatio || 1;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (context === null) return null;
  context.font = fontOf(ratio);
  const textWidth = context.measureText(pill.name).width;
  canvas.width = Math.ceil(textWidth + 2 * PADDING_X * ratio);
  canvas.height = Math.ceil(HEIGHT * ratio);
  drawPill(context, pill, ratio);
  return {
    data: context.getImageData(0, 0, canvas.width, canvas.height),
    pixelRatio: ratio,
  };
}
