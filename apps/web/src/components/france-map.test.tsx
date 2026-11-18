import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FranceMap } from './france-map';

const fake = vi.hoisted(() => ({
  handlers: new Map<string, (event?: unknown) => void>(),
  options: [] as unknown[],
  features: [] as unknown[],
  sources: [] as unknown[],
  hashes: [] as string[],
}));

vi.mock('maplibre-gl', () => ({
  setWorkerUrl: vi.fn<() => void>(),
  NavigationControl: class {},
  Map: class {
    constructor(options: unknown) {
      fake.options.push(options);
      fake.hashes.push(window.location.hash);
    }
    addControl(): void {}
    addLayer(): void {}
    addSource(id: string, source: unknown): void {
      fake.sources.push({ id, source });
    }
    on(event: string, handler: (event?: unknown) => void): void {
      fake.handlers.set(event, handler);
    }
    queryRenderedFeatures(): unknown[] {
      return fake.features;
    }
    remove(): void {
      window.history.replaceState(null, '', window.location.pathname);
    }
  },
}));

const emit = (event: string): void => {
  act(() => fake.handlers.get(event)?.({ point: { x: 1, y: 2 } }));
};

const mapRegion = (): HTMLElement =>
  screen.getByRole('region', { name: 'Carte de France' });

describe('FranceMap', () => {
  afterEach(() => {
    cleanup();
    fake.handlers.clear();
    fake.options.length = 0;
    fake.features.length = 0;
    fake.sources.length = 0;
    fake.hashes.length = 0;
    window.history.replaceState(null, '', '/');
  });

  it('keeps the position in the URL', () => {
    render(<FranceMap />);
    expect(fake.options[0]).toMatchObject({ hash: true });
  });

  it('keeps the position of the URL when React mounts the map twice', () => {
    window.history.replaceState(null, '', '/#17/43.6/1.49');
    render(
      <StrictMode>
        <FranceMap />
      </StrictMode>,
    );
    expect(fake.hashes.at(-1)).toBe('#17/43.6/1.49');
    expect(window.location.hash).toBe('#17/43.6/1.49');
  });

  it('says when the map has finished drawing', () => {
    render(<FranceMap />);
    expect(mapRegion().getAttribute('aria-busy')).toBe('true');
    emit('idle');
    expect(mapRegion().getAttribute('aria-busy')).toBe('false');
    emit('movestart');
    expect(mapRegion().getAttribute('aria-busy')).toBe('true');
  });

  it('loads building tiles from its own origin', () => {
    render(<FranceMap />);
    emit('load');
    expect(fake.sources[0]).toMatchObject({
      id: 'buildings',
      source: {
        tiles: [`${window.location.origin}/tiles/building_map/{z}/{x}/{y}`],
      },
    });
  });

  it('shows the clicked building, then closes it', () => {
    fake.features.push({
      properties: {
        rnb_id: 'ABC123',
        energy_label: 'D',
        construction_year: 1996,
      },
    });
    render(<FranceMap />);
    emit('click');
    const panel = screen.getByRole('region', { name: 'Bâtiment sélectionné' });
    expect(panel.textContent).toContain('D');
    expect(panel.textContent).toContain('1996');
    expect(panel.textContent).toContain('ABC123');
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(
      screen.queryByRole('region', { name: 'Bâtiment sélectionné' }),
    ).toBeNull();
  });

  it('says when a building has no published diagnosis', () => {
    fake.features.push({ properties: { rnb_id: 'ABC123' } });
    render(<FranceMap />);
    emit('click');
    expect(screen.getByText('Aucun DPE publié')).toBeDefined();
    expect(screen.getByText('Année inconnue')).toBeDefined();
  });

  it('shows nothing when the click misses every building', () => {
    render(<FranceMap />);
    emit('click');
    expect(
      screen.queryByRole('region', { name: 'Bâtiment sélectionné' }),
    ).toBeNull();
  });
});
