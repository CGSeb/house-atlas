import { useCallback, useLayoutEffect, useRef } from 'react';

interface PendingRestore {
  fallback: HTMLElement | undefined;
}

function focusOrigin(element: Element | null, fallback?: HTMLElement): void {
  if (element instanceof HTMLElement && element.isConnected) {
    element.focus();
  } else {
    fallback?.focus();
  }
}

export function useFocusOrigin() {
  const origin = useRef<Element | null>(null);
  const pending = useRef<PendingRestore | null>(null);

  useLayoutEffect(() => {
    const request = pending.current;
    if (request === null) return;
    pending.current = null;
    const element = origin.current;
    origin.current = null;
    focusOrigin(element, request.fallback);
  });

  const remember = useCallback((): void => {
    origin.current = document.activeElement;
  }, []);

  const restore = useCallback((fallback?: HTMLElement): void => {
    pending.current = { fallback };
  }, []);

  return { remember, restore };
}
