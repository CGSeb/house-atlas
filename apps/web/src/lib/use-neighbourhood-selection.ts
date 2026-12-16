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
import { NEIGHBOURHOOD_URL_PARAM } from '@/lib/map-url';
import { useFocusOrigin } from '@/lib/use-focus-origin';

export type NeighbourhoodSelection =
  | { status: 'loading'; code: string }
  | { status: 'ready'; neighbourhood: Neighbourhood }
  | { status: 'not-found'; code: string }
  | { status: 'error'; code: string };

/** The neighbourhood, or null when the loaded territory has no such IRIS zone. */
export async function fetchNeighbourhood(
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
    code: new URLSearchParams(window.location.search).get(
      NEIGHBOURHOOD_URL_PARAM,
    ),
  });
  return parsed.success ? parsed.data.code : null;
}

function writeCodeInUrl(code: string | null): void {
  if (
    code ===
    new URLSearchParams(window.location.search).get(NEIGHBOURHOOD_URL_PARAM)
  ) {
    return;
  }
  const url = new URL(window.location.href);
  if (code === null) {
    url.searchParams.delete(NEIGHBOURHOOD_URL_PARAM);
  } else {
    url.searchParams.set(NEIGHBOURHOOD_URL_PARAM, code);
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

function useNeighbourhoodsInView() {
  const [visible, setVisible] = useState<VisibleNeighbourhood[]>([]);
  const [centre, setCentre] = useState<VisibleNeighbourhood | null | undefined>(
    undefined,
  );

  const onVisible = useCallback((next: VisibleNeighbourhood[]): void => {
    setVisible((current) =>
      sameNeighbourhoods(current, next) ? current : next,
    );
  }, []);

  const onCentre = useCallback((next: VisibleNeighbourhood | null): void => {
    setCentre((current) =>
      current !== undefined && current?.code === next?.code ? current : next,
    );
  }, []);

  return { visible, centre, onVisible, onCentre };
}

function useSelectedNeighbourhood(onPick: () => void) {
  const [selection, setSelection] = useState<NeighbourhoodSelection | null>(
    null,
  );
  const pending = useRef<AbortController | null>(null);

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

  return { selection, select };
}

export function useNeighbourhoodSelection(onPick: () => void) {
  const { selection, select: show } = useSelectedNeighbourhood(onPick);
  const inView = useNeighbourhoodsInView();
  const { onVisible, onCentre } = inView;
  const { remember, restore } = useFocusOrigin();
  const layer = useRef<NeighbourhoodLayer | null>(null);
  const [focusRequest, setFocusRequest] = useState<number | null>(null);

  const select = useCallback(
    (code: string | null): void => {
      if (code !== null) remember();
      setFocusRequest(null);
      show(code);
    },
    [remember, show],
  );

  const pick = useCallback(
    (code: string): void => {
      select(code);
      setFocusRequest((current) => (current ?? 0) + 1);
    },
    [select],
  );

  const close = useCallback(
    (fallback?: HTMLElement): void => {
      show(null);
      restore(fallback);
    },
    [restore, show],
  );

  const connect = useCallback(
    (map: MapLibreMap, origin: string): void => {
      layer.current = connectNeighbourhoods(map, origin, {
        onSelect: select,
        onVisible,
        onCentre,
      });
      const code = codeInUrl();
      layer.current.highlight(code);
      if (code !== null) show(code);
    },
    [select, show, onVisible, onCentre],
  );

  const code = selectedCode(selection);
  useEffect(() => {
    layer.current?.highlight(code);
  }, [code]);

  return {
    selection,
    focusRequest,
    select,
    pick,
    close,
    visible: inView.visible,
    centre: inView.centre,
    connect,
  };
}
