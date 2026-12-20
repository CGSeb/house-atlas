import type { DrawingPoint } from './cross-section';
import { boxesFit, SCROLLBAR_WIDTH } from './drawing-legends';

export interface ReadingMarker {
  id: string;
  name: string;
  value: string;
  sentence?: string;
  source?: string;
  link?: { tab: string; href: string };
  wide: DrawingPoint;
  phone: DrawingPoint;
}

const HEIGHT = 44;

export function markerStyle(marker: ReadingMarker, wide: boolean) {
  const { x, y } = wide ? marker.wide : marker.phone;
  return { left: `${x * 100}%`, top: y - HEIGHT / 2, minHeight: HEIGHT };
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
