import { act, cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import type { Drawing } from '@/components/drawing-legends';
import type { LegendItem } from '@/lib/drawing-legends';

export const DRAWING: Drawing = {
  wide: { height: 400, art: <svg />, backdrop: <p>Fond grand écran</p> },
  phone: { height: 300, art: <svg />, backdrop: <p>Fond téléphone</p> },
};

export function legend(id: string, name: string, value: string, x: number) {
  return {
    id,
    name,
    value,
    explanation: <p>Explication {name}</p>,
    place: { x, y: 40, edge: 'top' as const },
    point: { x, y: 200 },
    phonePoint: { x, y: 150 },
  };
}

export const ITEMS: LegendItem[] = [
  legend('solaire', 'Solaire thermique', 'Favorable', 0.2),
  {
    ...legend('sondes', 'Géothermie', 'Défavorable', 0.5),
    longName: 'Géothermie sur sondes',
  },
  legend('patrimoine', 'Patrimoine', 'Aucune protection', 0.8),
];

export function legendButton(name: string): HTMLElement {
  return screen.getByRole('button', { name: new RegExp(`^${name}`) });
}

export function stubWindowWidth(): (desktop: boolean) => void {
  let wide = true;
  const listeners = new Set<() => void>();
  beforeEach(() => {
    wide = true;
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: wide,
      media: query,
      addEventListener: (_: string, listener: () => void) =>
        listeners.add(listener),
      removeEventListener: (_: string, listener: () => void) =>
        listeners.delete(listener),
    }));
  });
  afterEach(() => {
    cleanup();
    listeners.clear();
    vi.unstubAllGlobals();
  });
  return (desktop) => {
    wide = desktop;
    act(() => listeners.forEach((listener) => listener()));
  };
}
