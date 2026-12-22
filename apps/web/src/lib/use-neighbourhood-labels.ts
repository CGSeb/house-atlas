import type { Map as MapLibreMap } from 'maplibre-gl';
import { type RefObject, useEffect } from 'react';
import { z } from 'zod';
import { COMMUNE_LABELS_LAYER_ID } from '@/lib/commune-map';
import { formatWholeNumber } from '@/lib/count-format';
import {
  LABEL_POINTS,
  NEIGHBOURHOOD_ZOOMS,
  type VisibleNeighbourhood,
} from '@/lib/neighbourhood-map';
import {
  priceOf,
  type NeighbourhoodSummary,
} from '@/lib/neighbourhood-summary';
import type { DataState } from '@/lib/use-neighbourhood-data';

type SummaryOf = (code: string) => DataState<NeighbourhoodSummary>;
interface View {
  visible: VisibleNeighbourhood[];
  select: (code: string) => void;
}

function labelButton(
  item: VisibleNeighbourhood,
  summary: DataState<NeighbourhoodSummary>,
  select: View['select'],
  showPrices: boolean,
) {
  const button = document.createElement('button');
  button.type = 'button';
  button.tabIndex = -1;
  button.className =
    'absolute cursor-pointer whitespace-nowrap text-center text-xs font-semibold text-foreground';
  button.textContent = item.name;
  button.style.textShadow =
    '0 0 2px var(--line-text), 0 0 4px var(--line-text)';
  button.onclick = () => select(item.code);
  const price =
    showPrices && summary.status === 'ready'
      ? priceOf(summary.data.prices, 'house')
      : null;
  if (price !== null) {
    const line = document.createElement('span');
    line.className = 'block font-extrabold tabular-nums';
    line.textContent = `${formatWholeNumber(price.medianPricePerSqm)} €`;
    button.append(line);
  }
  return button;
}

const pointSchema = z.object({
  type: z.literal('Point'),
  coordinates: z.tuple([z.number(), z.number()]),
});

function project(map: MapLibreMap, geometry: unknown) {
  const result = pointSchema.safeParse(geometry);
  return result.success ? map.project(result.data.coordinates) : null;
}

function positions(map: MapLibreMap) {
  const points = new Map<string, { x: number; y: number }>();
  const features = map.queryRenderedFeatures({ layers: [LABEL_POINTS] });
  for (const { geometry, properties } of features) {
    const point = project(map, geometry);
    if (point && typeof properties.code === 'string')
      points.set(properties.code, point);
  }
  return points;
}

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function boxAt(
  map: MapLibreMap,
  point: { x: number; y: number },
  button: HTMLButtonElement,
): Box {
  const width = button.offsetWidth;
  const height = button.offsetHeight;
  const left = point.x - width / 2;
  const right = left + width;
  let top = point.y - height / 2;
  let previousTop: number;
  do {
    previousTop = top;
    const communes = map.queryRenderedFeatures(
      [
        [left, top],
        [right, top + height],
      ],
      { layers: [COMMUNE_LABELS_LAYER_ID] },
    );
    for (const { geometry } of communes) {
      const centre = project(map, geometry);
      if (centre) top = Math.max(top, centre.y + 17);
    }
  } while (top > previousTop);
  return { left, top, right, bottom: top + height };
}

function place(
  map: MapLibreMap,
  buttons: Map<string, HTMLButtonElement>,
): void {
  const zoom = map.getZoom();
  const visible =
    zoom >= NEIGHBOURHOOD_ZOOMS.minzoom && zoom < NEIGHBOURHOOD_ZOOMS.maxzoom;
  const points = visible ? positions(map) : null;
  const boxes: Box[] = [];
  for (const [code, button] of buttons) {
    const point = points?.get(code);
    button.style.visibility = 'hidden';
    if (!point) continue;
    const box = boxAt(map, point, button);
    if (
      boxes.some(
        (b) =>
          box.left < b.right &&
          box.right > b.left &&
          box.top < b.bottom &&
          box.bottom > b.top,
      )
    )
      continue;
    boxes.push(box);
    button.style.left = `${box.left}px`;
    button.style.top = `${box.top}px`;
    button.style.visibility = 'visible';
  }
}

interface Labels {
  ref: RefObject<MapLibreMap | null>;
  view: View;
  selected: string | null;
  summaryOf: SummaryOf;
  showPrices: boolean;
}

export function useNeighbourhoodLabels({
  ref,
  view,
  selected,
  summaryOf,
  showPrices,
}: Labels) {
  const { visible, select } = view;
  useEffect(() => {
    const map = ref.current;
    if (!map || !visible.length) return;
    const buttons = new Map<string, HTMLButtonElement>();
    const ordered = visible.toSorted(
      (a, b) => Number(b.code === selected) - Number(a.code === selected),
    );
    for (const item of ordered) {
      const button = labelButton(
        item,
        summaryOf(item.code),
        select,
        showPrices,
      );
      buttons.set(item.code, button);
      map.getContainer().append(button);
    }
    const update = () => place(map, buttons);
    update();
    map.on('move', update);
    map.on('idle', update);
    return () => {
      map.off('move', update);
      map.off('idle', update);
      for (const button of buttons.values()) button.remove();
    };
  }, [ref, visible, select, selected, summaryOf, showPrices]);
}
