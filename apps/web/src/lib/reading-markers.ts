import type { CSSProperties } from 'react';
import { FRAME_WIDTH, type DrawingPoint } from './cross-section';
import { boxesFit, SCROLLBAR_WIDTH } from './drawing-legends';

export interface ReadingMarker {
  id: string;
  centered?: boolean;
  name: string;
  value: string;
  sentence?: string;
  source?: string;
  link?: { tab: string; href: string };
  wide: DrawingPoint;
  phone: DrawingPoint;
}

const HEIGHT = 44;

export type CssVars = CSSProperties & Record<`--${string}`, string | number>;

function markerLeft(marker: ReadingMarker, wide: boolean): string {
  const { x } = wide ? marker.wide : marker.phone;
  const offset = (x - 0.5) * (wide ? FRAME_WIDTH.wide : FRAME_WIDTH.phone);
  const inset = marker.name.length * 5 + 12;
  return marker.centered
    ? `clamp(${inset}px, calc(50% + ${offset}px), calc(100% - ${inset}px))`
    : `${x * 100}%`;
}

export function markerVars(marker: ReadingMarker): CssVars {
  return {
    '--marker-left': markerLeft(marker, false),
    '--marker-left-wide': markerLeft(marker, true),
    '--marker-top': `${marker.phone.y - HEIGHT / 2}px`,
    '--marker-top-wide': `${marker.wide.y - HEIGHT / 2}px`,
  };
}

function markerStyle(marker: ReadingMarker, wide: boolean) {
  const { y } = wide ? marker.wide : marker.phone;
  return {
    left: markerLeft(marker, wide),
    top: y - HEIGHT / 2,
    minHeight: HEIGHT,
  };
}

export function markersFit(
  markers: readonly ReadingMarker[],
  windowWidth: number,
  drawing: Record<'wide' | 'phone', { height: number }>,
) {
  const wide = windowWidth >= 960;
  const width = (windowWidth - SCROLLBAR_WIDTH) * (wide ? 2 / 3 : 1);
  const height = wide ? drawing.wide.height : drawing.phone.height;
  const boxes = markers.map((marker) => {
    const { top, minHeight } = markerStyle(marker, wide);
    const center = (wide ? marker.wide : marker.phone).x * width;
    const radius = marker.name.length * 5 + 14;
    return {
      left: center - radius,
      right: center + radius,
      top,
      bottom: top + minHeight,
    };
  });
  return (
    boxes.every((box) => box.top >= 0 && box.bottom <= height) &&
    boxesFit(boxes, 0, width)
  );
}
