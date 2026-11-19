import { useCallback, useRef } from 'react';

/**
 * Remembers the focused element when a panel opens, and gives it the focus back when the panel closes.
 * When that element has left the page, `restore` focuses `fallback` instead.
 */
export function useFocusOrigin() {
  const origin = useRef<Element | null>(null);

  const remember = useCallback((): void => {
    origin.current = document.activeElement;
  }, []);

  const restore = useCallback((fallback?: HTMLElement): void => {
    const element = origin.current;
    origin.current = null;
    if (element instanceof HTMLElement && element.isConnected) {
      element.focus();
    } else {
      fallback?.focus();
    }
  }, []);

  return { remember, restore };
}
