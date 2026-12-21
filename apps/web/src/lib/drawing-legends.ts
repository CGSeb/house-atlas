import type { ReactNode } from 'react';
import { type DrawingPoint, FRAME_WIDTH } from './cross-section';

export type LegendEdge = 'top' | 'right' | 'bottom' | 'left';

export interface LegendPlace extends DrawingPoint {
  edge: LegendEdge;
}

export interface DrawingLegend {
  id: string;
  name: string;
  longName?: string;
  value: string;
  explanation: ReactNode;
  place: LegendPlace;
  point?: DrawingPoint;
  phonePoint: DrawingPoint;
}

export interface LegendGroup {
  title: string;
  shortTitle?: string;
  place: DrawingPoint;
  phonePlace: DrawingPoint;
}

export type LegendItem = DrawingLegend | LegendGroup;

export interface LegendRow {
  id: string;
  name: string;
  value: string;
  explanation: ReactNode;
  number?: number;
  color?: string;
  category?: string;
}

interface LegendSection {
  title?: string;
  rows: LegendRow[];
}

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface TextStyle {
  charWidth: number;
  lineHeight: number;
}

const LEGEND_MAX_WIDTH = 250;
const LEGEND_PADDING_X = 12;
const LEGEND_PADDING_Y = 6;
const LEGEND_BORDER = 2;
const LEGEND_INNER = LEGEND_MAX_WIDTH - 2 * (LEGEND_PADDING_X + LEGEND_BORDER);
const NAME_TEXT: TextStyle = { charWidth: 8.5, lineHeight: 20 };
const VALUE_TEXT: TextStyle = { charWidth: 11, lineHeight: 24 };
const GROUP_TEXT: TextStyle = { charWidth: 10, lineHeight: 24 };
const BREAKING_SPACES = /[^\S\u00a0\u202f]+/;
export const SCROLLBAR_WIDTH = 17;

export const EDGE_SHIFT: Record<LegendEdge, readonly [number, number]> = {
  top: [-0.5, 0],
  right: [-1, -0.5],
  bottom: [-0.5, -1],
  left: [0, -0.5],
};

const PASTILLE_RADIUS = 14;

export function frameLeft(
  x: number,
  frameWidth: number = FRAME_WIDTH.phone,
): string {
  return `calc(50% + ${(x - 0.5) * frameWidth}px)`;
}

export function pastillePosition(
  { x, y }: DrawingPoint,
  frameHeight: number,
  frameWidth: number = FRAME_WIDTH.phone,
): { left: string; top: number } {
  const inset = PASTILLE_RADIUS / frameWidth;
  const inFrame = Math.min(Math.max(x, inset), 1 - inset);
  return {
    left: `clamp(${PASTILLE_RADIUS}px, ${frameLeft(inFrame, frameWidth)}, calc(100% - ${PASTILLE_RADIUS}px))`,
    top: Math.min(Math.max(y, PASTILLE_RADIUS), frameHeight - PASTILLE_RADIUS),
  };
}

export function isLegendGroup(item: LegendItem): item is LegendGroup {
  return 'title' in item;
}

export function legendsOf(items: readonly LegendItem[]): DrawingLegend[] {
  return items.filter((item): item is DrawingLegend => !isLegendGroup(item));
}

export function sectionsOf(items: readonly LegendItem[]): LegendSection[] {
  const sections: LegendSection[] = [];
  let number = 0;
  for (const item of items) {
    if (isLegendGroup(item)) {
      sections.push({ title: item.title, rows: [] });
      continue;
    }
    number += 1;
    const section = sections.at(-1) ?? { rows: [] };
    if (sections.length === 0) sections.push(section);
    section.rows.push({
      id: item.id,
      name: item.longName ?? item.name,
      value: item.value,
      explanation: item.explanation,
      number,
    });
  }
  return sections;
}

function wrappedText(
  text: string,
  { charWidth, lineHeight }: TextStyle,
): { width: number; height: number } {
  let lines = 0;
  let line = 0;
  let widest = 0;
  for (const word of text.split(BREAKING_SPACES).filter(Boolean)) {
    const width = word.length * charWidth;
    const joined = line === 0 ? width : line + charWidth + width;
    if (joined <= LEGEND_INNER) {
      line = joined;
    } else if (width <= LEGEND_INNER) {
      lines += line === 0 ? 0 : 1;
      line = width;
    } else {
      lines += (line === 0 ? 0 : 1) + Math.ceil(width / LEGEND_INNER);
      line = 0;
    }
    widest = Math.max(widest, line, width);
  }
  lines += line === 0 ? 0 : 1;
  return {
    width: lines > 1 ? LEGEND_INNER : Math.min(LEGEND_INNER, widest),
    height: Math.max(1, lines) * lineHeight,
  };
}

export function legendSize(legend: DrawingLegend): {
  width: number;
  height: number;
} {
  const name = wrappedText(legend.name, NAME_TEXT);
  const value = wrappedText(legend.value, VALUE_TEXT);
  return {
    width:
      Math.max(name.width, value.width) +
      2 * (LEGEND_PADDING_X + LEGEND_BORDER),
    height: name.height + value.height + 2 * (LEGEND_PADDING_Y + LEGEND_BORDER),
  };
}

export function legendBox(legend: DrawingLegend): Box {
  const { width, height } = legendSize(legend);
  const [shiftX, shiftY] = EDGE_SHIFT[legend.place.edge];
  const left = legend.place.x * FRAME_WIDTH.wide + shiftX * width;
  const top = legend.place.y + shiftY * height;
  return { left, top, right: left + width, bottom: top + height };
}

function groupBox({ title, place }: LegendGroup): Box {
  const left = place.x * FRAME_WIDTH.wide;
  return {
    left,
    top: place.y,
    right: left + title.length * GROUP_TEXT.charWidth,
    bottom: place.y + GROUP_TEXT.lineHeight,
  };
}

function boxesMeet(a: Box, b: Box): boolean {
  return (
    a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
  );
}

export function legendsFit(
  items: readonly LegendItem[],
  windowWidth: number,
): boolean {
  const visible = windowWidth - SCROLLBAR_WIDTH;
  const hidden = Math.max(0, (FRAME_WIDTH.wide - visible) / 2);
  const boxes = items.map((item) =>
    isLegendGroup(item) ? groupBox(item) : legendBox(item),
  );
  return boxesFit(boxes, hidden, FRAME_WIDTH.wide - hidden);
}

export function boxesFit(
  boxes: readonly Box[],
  left: number,
  right: number,
): boolean {
  return boxes.every(
    (box, index) =>
      box.left >= left &&
      box.right <= right &&
      !boxes.slice(index + 1).some((other) => boxesMeet(box, other)),
  );
}
