import type { ExpressionSpecification } from 'maplibre-gl';

import { INK_COLOR } from '@/lib/map-colors';

export const COMMUNE_COLOR = INK_COLOR;

const PILL_PREFIX = 'commune-pill';
const PILL_ID = /^commune-pill:([01]):(.+)$/;
const FONT_SIZE = 13;
const PADDING_X = 8;
const HEIGHT = 24;
const BORDER = 1.5;
const RING = 2;
const PILL_LIGHT = '#ffffff';
const PILL_NAVY = INK_COLOR;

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

function fontOf(ratio: number, selected: boolean): string {
  const family = getComputedStyle(document.body).fontFamily || 'sans-serif';
  return `${selected ? 800 : 600} ${FONT_SIZE * ratio}px ${family}`;
}

function outline(
  context: CanvasRenderingContext2D,
  inset: number,
  thickness: number,
  color: string,
): void {
  const { width, height } = context.canvas;
  const side = height - 2 * inset - thickness;
  context.beginPath();
  context.roundRect(
    inset + thickness / 2,
    inset + thickness / 2,
    width - 2 * inset - thickness,
    side,
    side / 2,
  );
  context.lineWidth = thickness;
  context.strokeStyle = color;
}

function drawPill(
  context: CanvasRenderingContext2D,
  { name, selected }: Pill,
  ratio: number,
): void {
  const { width, height } = context.canvas;
  const border = BORDER * ratio;
  outline(context, 0, border, PILL_NAVY);
  context.fillStyle = selected ? PILL_NAVY : PILL_LIGHT;
  context.fill();
  context.stroke();
  if (selected) {
    outline(context, border, RING * ratio, PILL_LIGHT);
    context.stroke();
  }
  context.font = fontOf(ratio, selected);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = selected ? PILL_LIGHT : PILL_NAVY;
  context.fillText(name, width / 2, height / 2);
}

export function pillImage(pill: Pill): PillImage | null {
  const ratio = window.devicePixelRatio || 1;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (context === null) return null;
  context.font = fontOf(ratio, pill.selected);
  const textWidth = context.measureText(pill.name).width;
  canvas.width = Math.ceil(textWidth + 2 * PADDING_X * ratio);
  canvas.height = Math.ceil(HEIGHT * ratio);
  drawPill(context, pill, ratio);
  return {
    data: context.getImageData(0, 0, canvas.width, canvas.height),
    pixelRatio: ratio,
  };
}
