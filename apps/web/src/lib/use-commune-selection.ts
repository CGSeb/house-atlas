import {
  type Commune,
  CommuneParamsSchema,
  CommuneSchema,
} from '@house-atlas/shared';
import type { Map as MapLibreMap } from 'maplibre-gl';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  type CommuneLayer,
  type VisibleCommune,
  connectCommunes,
} from '@/lib/commune-map';
import {
  COMMUNE_URL_PARAM,
  writeZoneInUrl,
  zoneCodeInUrl,
} from '@/lib/map-url';
import { useFocusOrigin } from '@/lib/use-focus-origin';
import { neighbourhoodCodeInUrl } from '@/lib/use-neighbourhood-selection';

interface Pending {
  code: string;
  name: string | null;
}

export type CommuneSelection =
  | ({ status: 'loading' | 'not-found' | 'error' } & Pending)
  | { status: 'ready'; commune: Commune };

export const communePath = (code: string): string =>
  `/communes/${encodeURIComponent(code)}`;

async function fetchCommune(
  code: string,
  signal: AbortSignal,
): Promise<Commune | null> {
  const response = await fetch(`${communePath(code)}/figures`, { signal });
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Commune ${code} answered ${response.status}`);
  }
  return CommuneSchema.parse(await response.json());
}

function communeCodeInUrl(): string | null {
  const parsed = CommuneParamsSchema.safeParse({
    code: zoneCodeInUrl(COMMUNE_URL_PARAM),
  });
  return parsed.success ? parsed.data.code : null;
}

export function selectedCommuneCode(
  selection: CommuneSelection | null,
): string | null {
  if (selection === null) return null;
  return selection.status === 'ready' ? selection.commune.code : selection.code;
}

const sameCommunes = (a: VisibleCommune[], b: VisibleCommune[]): boolean =>
  a.length === b.length && a.every(({ code }, i) => code === b[i]?.code);

function useSelectedCommune(onPick: () => void) {
  const [selection, setSelection] = useState<CommuneSelection | null>(null);
  const pending = useRef<AbortController | null>(null);

  const select = useCallback(
    (commune: Pending | null): void => {
      pending.current?.abort();
      if (commune === null) {
        writeZoneInUrl(COMMUNE_URL_PARAM, null);
        setSelection(null);
        return;
      }
      onPick();
      writeZoneInUrl(COMMUNE_URL_PARAM, commune.code);
      const controller = new AbortController();
      pending.current = controller;
      setSelection({ status: 'loading', ...commune });
      fetchCommune(commune.code, controller.signal).then(
        (found) =>
          setSelection(
            found === null
              ? { status: 'not-found', ...commune }
              : { status: 'ready', commune: found },
          ),
        () => {
          if (!controller.signal.aborted) {
            setSelection({ status: 'error', ...commune });
          }
        },
      );
    },
    [onPick],
  );

  return { selection, select };
}

function useCommunesInView() {
  const [visible, setVisible] = useState<VisibleCommune[]>([]);
  const onVisible = useCallback((next: VisibleCommune[]): void => {
    setVisible((current) => (sameCommunes(current, next) ? current : next));
  }, []);
  return { visible, onVisible };
}

function openCommuneOfUrl(
  show: (commune: Pending | null) => void,
): string | null {
  const code = communeCodeInUrl();
  if (neighbourhoodCodeInUrl() !== null) {
    writeZoneInUrl(COMMUNE_URL_PARAM, null);
    return null;
  }
  show(code === null ? null : { code, name: null });
  return code;
}

export function useCommuneSelection(onPick: () => void) {
  const { selection, select: show } = useSelectedCommune(onPick);
  const { visible, onVisible } = useCommunesInView();
  const { remember, restore } = useFocusOrigin();
  const layer = useRef<CommuneLayer | null>(null);
  const [focusRequest, setFocusRequest] = useState<number | null>(null);

  const select = useCallback(
    (commune: VisibleCommune | null): void => {
      if (commune !== null) remember();
      setFocusRequest(null);
      show(commune);
    },
    [remember, show],
  );

  const pick = useCallback(
    (commune: VisibleCommune): void => {
      select(commune);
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
    (map: MapLibreMap): void => {
      layer.current = connectCommunes(map, { onSelect: select, onVisible });
      layer.current.highlight(openCommuneOfUrl(show));
    },
    [select, show, onVisible],
  );

  const code = selectedCommuneCode(selection);
  useEffect(() => {
    layer.current?.highlight(code);
  }, [code]);

  return { selection, focusRequest, select, pick, close, visible, connect };
}
