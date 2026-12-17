'use client';

import {
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

export const SHEET_DESKTOP = '(min-width: 960px)';

type SheetTabChoice = 'pointer' | 'keyboard' | 'link';

interface Move {
  align: boolean;
  focus: boolean;
  reveal: boolean;
}

interface Sticky {
  barRef: RefObject<HTMLDivElement | null>;
  columnRef: RefObject<HTMLDivElement | null>;
  panelsRef: RefObject<HTMLDivElement | null>;
}

const STILL: Move = { align: false, focus: false, reveal: false };
const MOVES: Readonly<Record<SheetTabChoice | 'hash', Move>> = {
  pointer: { align: true, focus: false, reveal: false },
  keyboard: { align: true, focus: true, reveal: false },
  link: { align: true, focus: true, reveal: true },
  hash: { align: true, focus: false, reveal: false },
};
const PHONE_GAP_PX = 8;
const SEPARATOR = ' ';

const currentHash = (): string => window.location.hash;
const serverHash = (): string => '';

function tabOfHash(hash: string, ids: readonly string[]): string {
  const named = hash.replace(/^#/, '');
  return ids.includes(named) ? named : (ids[0] ?? '');
}

function alignPanels({ barRef, columnRef, panelsRef }: Sticky): void {
  const desktop = window.matchMedia(SHEET_DESKTOP).matches;
  const sticky = desktop ? columnRef.current : barRef.current;
  if (sticky === null || panelsRef.current === null) return;
  const box = sticky.getBoundingClientRect();
  const target = desktop ? box.top : box.bottom + PHONE_GAP_PX;
  const top = panelsRef.current.getBoundingClientRect().top;
  if (top < target) window.scrollBy({ top: top - target });
}

function applyMove(move: Move, sticky: Sticky, tab: string): void {
  if (move.align) alignPanels(sticky);
  if (move.reveal) sticky.barRef.current?.scrollIntoView({ block: 'nearest' });
  if (move.focus) {
    document.getElementById(tab)?.focus({ preventScroll: move.reveal });
  }
}

function linkedTab(event: MouseEvent, ids: readonly string[]): string | null {
  const modified =
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey;
  if (modified || !(event.target instanceof Element)) return null;
  const href = event.target.closest('a')?.getAttribute('href') ?? '';
  const id = href.startsWith('#') ? href.slice(1) : '';
  return ids.includes(id) ? id : null;
}

function useLinkedTabs(
  mainRef: RefObject<HTMLElement | null>,
  key: string,
  choose: (id: string, choice: SheetTabChoice) => void,
): void {
  useEffect(() => {
    const element = mainRef.current;
    if (element === null) return;
    const known = key.split(SEPARATOR);
    const open = (event: MouseEvent) => {
      const id = linkedTab(event, known);
      if (id === null) return;
      event.preventDefault();
      choose(id, 'link');
    };
    element.addEventListener('click', open);
    return () => element.removeEventListener('click', open);
  }, [mainRef, key, choose]);
}

export function useSheetTab(
  ids: readonly string[],
  tabIdOf: (id: string) => string,
) {
  const mainRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const panelsRef = useRef<HTMLDivElement>(null);
  const pending = useRef<Move>(STILL);
  const [choices, setChoices] = useState(0);
  const subscribe = useCallback((onChange: () => void) => {
    const follow = () => {
      pending.current = MOVES.hash;
      onChange();
    };
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);
  const hash = useSyncExternalStore(subscribe, currentHash, serverHash);
  const selected = tabOfHash(hash, ids);
  const shown = useRef(selected);
  const choose = useCallback((id: string, choice: SheetTabChoice) => {
    const url = new URL(window.location.href);
    url.hash = id;
    window.history.replaceState(null, '', url);
    pending.current = MOVES[choice];
    setChoices((count) => count + 1);
  }, []);
  useLinkedTabs(mainRef, ids.join(SEPARATOR), choose);
  useLayoutEffect(() => {
    const move = pending.current;
    const changed = shown.current !== selected;
    pending.current = STILL;
    shown.current = selected;
    applyMove(
      { ...move, align: move.align && changed },
      { barRef, columnRef, panelsRef },
      tabIdOf(selected),
    );
  }, [selected, choices, tabIdOf]);
  return { selected, choose, mainRef, barRef, columnRef, panelsRef };
}
