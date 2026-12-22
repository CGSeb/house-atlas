'use client';

import { useCallback, useSyncExternalStore } from 'react';

const KEY = 'house-atlas:vue-2d-forcee';

let session: boolean | null = null;
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of listeners) listener();
}

function readStored(): boolean {
  try {
    return window.localStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}

export function readFlatPreference(): boolean {
  return session ?? readStored();
}

export function writeFlatPreference(forced: boolean): void {
  session = forced;
  notify();
  try {
    if (forced) window.localStorage.setItem(KEY, '1');
    else window.localStorage.removeItem(KEY);
  } catch {
    session = forced;
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useFlatPreference(): boolean {
  const listen = useCallback((onChange: () => void) => {
    const unsubscribe = subscribe(onChange);
    return () => {
      listeners.delete(onChange);
      unsubscribe();
    };
  }, []);
  return useSyncExternalStore(listen, readFlatPreference, () => false);
}
