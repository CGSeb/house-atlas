import {
  type Neighbourhood,
  NeighbourhoodParamsSchema,
  NeighbourhoodSchema,
} from '@house-atlas/shared';
import type { Map as MapLibreMap } from 'maplibre-gl';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  type NeighbourhoodLayer,
  type VisibleNeighbourhood,
  connectNeighbourhoods,
} from '@/lib/neighbourhood-map';

export type NeighbourhoodSelection =
  | { status: 'loading'; code: string }
  | { status: 'ready'; neighbourhood: Neighbourhood }
  | { status: 'not-found'; code: string }
  | { status: 'error'; code: string };

/** Search parameter that holds the selected neighbourhood, so that a link reopens it. */
const URL_PARAM = 'quartier';

/** The neighbourhood, or null when the loaded territory has no such IRIS zone. */
async function fetchNeighbourhood(
  code: string,
  signal: AbortSignal,
): Promise<Neighbourhood | null> {
  const response = await fetch(`/neighbourhoods/${encodeURIComponent(code)}`, {
    signal,
  });
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Neighbourhood ${code} answered ${response.status}`);
  }
  return NeighbourhoodSchema.parse(await response.json());
}

function codeInUrl(): string | null {
  const parsed = NeighbourhoodParamsSchema.safeParse({
    code: new URLSearchParams(window.location.search).get(URL_PARAM),
  });
  return parsed.success ? parsed.data.code : null;
}

function writeCodeInUrl(code: string | null): void {
  const url = new URL(window.location.href);
  if (code === null) {
    url.searchParams.delete(URL_PARAM);
  } else {
    url.searchParams.set(URL_PARAM, code);
  }
  window.history.replaceState(null, '', url);
}

export function selectedCode(
  selection: NeighbourhoodSelection | null,
): string | null {
  if (selection === null) return null;
  return selection.status === 'ready'
    ? selection.neighbourhood.code
    : selection.code;
}

const sameNeighbourhoods = (
  a: VisibleNeighbourhood[],
  b: VisibleNeighbourhood[],
): boolean =>
  a.length === b.length && a.every(({ code }, i) => code === b[i]?.code);

/**
 * The neighbourhood shown in its panel, kept in the URL, and the neighbourhoods
 * in view. Picking one calls `onPick`, so that the building panel can close.
 */
export function useNeighbourhoodSelection(onPick: () => void) {
  const [selection, setSelection] = useState<NeighbourhoodSelection | null>(
    null,
  );
  const [visible, setVisible] = useState<VisibleNeighbourhood[]>([]);
  const pending = useRef<AbortController | null>(null);
  const layer = useRef<NeighbourhoodLayer | null>(null);

  const select = useCallback(
    (code: string | null): void => {
      pending.current?.abort();
      writeCodeInUrl(code);
      if (code === null) {
        setSelection(null);
        return;
      }
      onPick();
      const controller = new AbortController();
      pending.current = controller;
      setSelection({ status: 'loading', code });
      fetchNeighbourhood(code, controller.signal).then(
        (neighbourhood) =>
          setSelection(
            neighbourhood === null
              ? { status: 'not-found', code }
              : { status: 'ready', neighbourhood },
          ),
        () => {
          if (!controller.signal.aborted) {
            setSelection({ status: 'error', code });
          }
        },
      );
    },
    [onPick],
  );

  /** Connects the map, then reopens the neighbourhood of the URL. */
  const connect = useCallback(
    (map: MapLibreMap, origin: string): void => {
      layer.current = connectNeighbourhoods(map, origin, {
        onSelect: select,
        onVisible: (next) =>
          setVisible((current) =>
            sameNeighbourhoods(current, next) ? current : next,
          ),
      });
      const code = codeInUrl();
      layer.current.highlight(code);
      if (code !== null) select(code);
    },
    [select],
  );

  const code = selectedCode(selection);
  useEffect(() => {
    layer.current?.highlight(code);
  }, [code]);

  return { selection, select, visible, connect };
}
