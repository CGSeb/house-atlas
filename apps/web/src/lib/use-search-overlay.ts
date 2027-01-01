'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

function makeOthersInert(element: HTMLElement): () => void {
  const changed: Element[] = [];
  let node: HTMLElement | null = element;
  while (node !== null && node !== document.body) {
    const parent: HTMLElement | null = node.parentElement;
    for (const sibling of parent?.children ?? []) {
      if (sibling !== node && !sibling.hasAttribute('inert')) {
        sibling.setAttribute('inert', '');
        changed.push(sibling);
      }
    }
    node = parent;
  }
  return () => {
    for (const element of changed) element.removeAttribute('inert');
  };
}

export function useSearchOverlay() {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const restoreOthers = useRef<() => void>(() => undefined);

  const close = useCallback((): void => {
    restoreOthers.current();
    setOpen(false);
    opener.current?.focus();
  }, []);

  useEffect(() => {
    const element = panel.current;
    if (!open || element === null) return;
    restoreOthers.current = makeOthersInert(element);
    element.querySelector('input')?.focus();
    const closeOnEscape = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      restoreOthers.current();
    };
  }, [open, close]);

  return { open, opener, panel, show: (): void => setOpen(true), close };
}

export type SearchOverlayState = ReturnType<typeof useSearchOverlay>;
