import type { Map as MapLibreMap } from 'maplibre-gl';
import { z } from 'zod';
import {
  BUILDING_VOLUMES_LAYER_ID,
  BUILDINGS_LAYER_ID,
  BUILDINGS_MIN_ZOOM,
  isThreeD,
} from '@/lib/building-map';
import { DPE_LETTERS, type DpeLetter } from '@/lib/energy-labels';
import { type MapCamera, cameraOf, screenProjector } from '@/lib/map-camera';
import { letterPlacement, type Point } from '@/lib/letter-placement';

const LETTER_SIZE_PX = 14;
const LETTER_SQUARE_PX = 16;
const LETTER_CLASS =
  'absolute whitespace-nowrap text-center font-extrabold leading-none text-black';

const LETTERS_LAYER_IDS = [
  BUILDINGS_LAYER_ID,
  BUILDING_VOLUMES_LAYER_ID,
] as const;

const FeatureSchema = z.object({
  properties: z.object({
    rnb_id: z.string(),
    energy_label: z.string().nullish(),
    render_height: z.number().nullish(),
  }),
  geometry: z.object({ coordinates: z.unknown() }),
});

const PositionSchema = z.tuple([z.number(), z.number()]);

type Position = [number, number];

interface Viewport {
  width: number;
  height: number;
}

interface Wanted {
  letter: DpeLetter;
  point: Point;
}

function isPosition(value: unknown): value is Position {
  return PositionSchema.safeParse(value).success;
}

function ringsOf(coordinates: unknown): Position[][] {
  if (!Array.isArray(coordinates)) return [];
  if (
    coordinates.every((ring) => Array.isArray(ring) && ring.every(isPosition))
  )
    return coordinates;
  return coordinates.flatMap((polygon) =>
    Array.isArray(polygon)
      ? polygon.filter((ring) => Array.isArray(ring) && ring.every(isPosition))
      : [],
  );
}

function letterOf(label: string | null | undefined): DpeLetter | null {
  return DPE_LETTERS.find((letter) => letter === label) ?? null;
}

function labelFor(rnbId: string, letter: DpeLetter): HTMLSpanElement {
  const label = document.createElement('span');
  label.dataset.rnbId = rnbId;
  label.className = LETTER_CLASS;
  label.textContent = letter;
  label.style.fontSize = `${LETTER_SIZE_PX}px`;
  label.style.transform = 'translate(-50%, -50%)';
  label.style.pointerEvents = 'none';
  return label;
}

interface Group {
  letter: DpeLetter;
  height: number;
  rings: Position[][];
}

function groupsOf(features: unknown[]): Map<string, Group> {
  const groups = new Map<string, Group>();
  for (const feature of features) {
    const parsed = FeatureSchema.safeParse(feature);
    if (!parsed.success) continue;
    const { rnb_id, energy_label, render_height } = parsed.data.properties;
    const letter = letterOf(energy_label);
    if (letter === null) continue;
    const height = render_height ?? 0;
    const known = groups.get(rnb_id);
    if (known === undefined) groups.set(rnb_id, { letter, height, rings: [] });
    else known.height = Math.max(known.height, height);
    const group = groups.get(rnb_id);
    if (group !== undefined)
      for (const ring of ringsOf(parsed.data.geometry.coordinates))
        group.rings.push(ring);
  }
  return groups;
}

function wantedLetters(
  map: MapLibreMap,
  camera: MapCamera,
  lifted: boolean,
  viewport: Viewport,
): Map<string, Wanted> {
  const projector = screenProjector(camera);
  const wanted = new Map<string, Wanted>();
  for (const [rnbId, group] of groupsOf(
    map.queryRenderedFeatures(undefined, { layers: [...LETTERS_LAYER_IDS] }),
  )) {
    const altitude = lifted ? group.height : 0;
    const rings = group.rings.map((ring) =>
      ring.map((position) => projector(position[0], position[1], altitude)),
    );
    const point = letterPlacement(rings, viewport, LETTER_SQUARE_PX);
    if (point !== null) wanted.set(rnbId, { letter: group.letter, point });
  }
  return wanted;
}

function syncLetters(
  letters: Map<string, HTMLSpanElement>,
  wanted: Map<string, Wanted>,
  container: HTMLElement | null,
): void {
  for (const [rnbId, label] of letters)
    if (!wanted.has(rnbId)) {
      label.remove();
      letters.delete(rnbId);
    }
  for (const [rnbId, entry] of wanted) {
    const label = letters.get(rnbId) ?? labelFor(rnbId, entry.letter);
    label.textContent = entry.letter;
    label.style.left = `${entry.point.x}px`;
    label.style.top = `${entry.point.y}px`;
    label.style.visibility = 'visible';
    if (!letters.has(rnbId)) {
      letters.set(rnbId, label);
      container?.append(label);
    }
  }
}

export interface DpeLetters {
  refresh: () => void;
}

export function connectDpeLetters(map: MapLibreMap): DpeLetters {
  const container = map.getContainer();
  const letters = new Map<string, HTMLSpanElement>();
  const hide = (): void => {
    for (const label of letters.values()) label.style.visibility = 'hidden';
  };
  const refresh = (): void => {
    if (container === null || map.getZoom() < BUILDINGS_MIN_ZOOM) {
      for (const label of letters.values()) label.remove();
      letters.clear();
      return;
    }
    const viewport = {
      width: container.clientWidth,
      height: container.clientHeight,
    };
    syncLetters(
      letters,
      wantedLetters(map, cameraOf(map), isThreeD(map), viewport),
      container,
    );
  };
  map.on('movestart', hide);
  map.on('moveend', refresh);
  map.on('idle', refresh);
  map.on('resize', refresh);
  return { refresh };
}
