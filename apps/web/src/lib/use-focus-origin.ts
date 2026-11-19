import { useCallback, useRef } from 'react';

/** Remembers the focused element when a panel opens, and gives it the focus back when the panel closes. */
export function useFocusOrigin() {
  const origin = useRef<Element | null>(null);

  const remember = useCallback((): void => {
    origin.current = document.activeElement;
  }, []);

  const restore = useCallback((): void => {
    const element = origin.current;
    origin.current = null;
    if (element instanceof HTMLElement && element.isConnected) {
      element.focus();
    }
  }, []);

  return { remember, restore };
}
