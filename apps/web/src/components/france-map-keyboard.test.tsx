import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FranceMap } from './france-map';

const fake = vi.hoisted(() => ({
  handlers: new Map<string, (event?: unknown) => void>(),
  features: [] as unknown[],
  layers: new Map<string, unknown>(),
  filters: [] as { id: string; filter: unknown }[],
  zoom: 16,
  canvas: null as HTMLElement | null,
}));

vi.mock('maplibre-gl', () => ({
  setWorkerUrl: vi.fn<() => void>(),
  NavigationControl: class {},
  Map: class {
    addControl(): void {}
    addSource(): void {}
    addLayer(layer: { id: string }): void {
      fake.layers.set(layer.id, layer);
    }
    getLayer(id: string): unknown {
      return fake.layers.get(id);
    }
    setFilter(id: string, filter: unknown): void {
      fake.filters.push({ id, filter });
    }
    getZoom(): number {
      return fake.zoom;
    }
    getCenter(): { lng: number; lat: number } {
      return { lng: 1.5, lat: 43.6 };
    }
    on(event: string, handler: (event?: unknown) => void): void {
      fake.handlers.set(event, handler);
    }
    jumpTo(): void {}
    queryRenderedFeatures(): unknown[] {
      return fake.features;
    }
    getCanvas(): HTMLElement | null {
      return fake.canvas;
    }
    remove(): void {}
  },
}));

const emit = (event: string): void => {
  act(() => fake.handlers.get(event)?.({ point: { x: 1, y: 2 } }));
};

const square = (lon: number, lat: number): number[][][] => [
  [
    [lon, lat],
    [lon + 0.0001, lat],
    [lon + 0.0001, lat + 0.0001],
    [lon, lat],
  ],
];

const drawn = (
  rnbId: string,
  lon: number,
  energyLabel: string | null = 'D',
  lat = 43.6,
): unknown => ({
  properties: { rnb_id: rnbId, energy_label: energyLabel },
  geometry: { type: 'Polygon', coordinates: square(lon, lat) },
});

const building = (rnbId: string) => ({
  rnbId,
  energyLabel: 'D',
  constructionYear: 2000,
  addresses: [],
});

const list = (): HTMLElement =>
  screen.getByRole('navigation', { name: 'Bâtiments visibles' });

const openList = (): void => {
  fireEvent.click(
    within(list()).getByRole('button', {
      name: 'Lister les bâtiments visibles',
      expanded: false,
    }),
  );
};

const panel = (): HTMLElement | null =>
  screen.queryByRole('region', { name: 'Bâtiment sélectionné' });

const highlighted = (): unknown => fake.filters.at(-1)?.filter;

describe('FranceMap keyboard list', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockImplementation((url) =>
          Promise.resolve(
            Response.json(
              building(
                typeof url === 'string' ? url.replace('/buildings/', '') : '',
              ),
            ),
          ),
        ),
    );
  });

  afterEach(() => {
    cleanup();
    fake.handlers.clear();
    fake.features.length = 0;
    fake.layers.clear();
    fake.filters.length = 0;
    fake.zoom = 16;
    fake.canvas = null;
    vi.unstubAllGlobals();
  });

  it('lists nothing below zoom 16', () => {
    fake.zoom = 15.9;
    fake.features.push(drawn('NEAR', 1.5));
    render(<FranceMap />);
    emit('idle');
    expect(
      screen.queryByRole('navigation', { name: 'Bâtiments visibles' }),
    ).toBeNull();
  });

  it('lists the drawn buildings once each, nearest to the center first', () => {
    fake.features.push(
      drawn('FAR', 1.502, null),
      drawn('NEAR', 1.5),
      drawn('FAR', 1.5021, null),
      { properties: { name: 'not a building' }, geometry: {} },
    );
    render(<FranceMap />);
    emit('idle');
    openList();
    const names = within(list())
      .getAllByRole('button', { name: /^Bâtiment / })
      .map((button) => button.textContent);
    expect(names).toEqual([
      'Bâtiment NEAR, étiquette énergie D',
      'Bâtiment FAR, aucun DPE publié',
    ]);
    expect(
      within(list()).getByText('2 bâtiments visibles sur la carte.'),
    ).toBeDefined();
  });

  it('measures distances on the ground, not in degrees', () => {
    fake.features.push(
      drawn('NORTH', 1.5, 'D', 43.6012),
      drawn('EAST', 1.5014, 'D', 43.6),
    );
    render(<FranceMap />);
    emit('idle');
    openList();
    const names = within(list())
      .getAllByRole('button', { name: /^Bâtiment / })
      .map((button) => button.textContent);
    expect(names).toEqual([
      'Bâtiment EAST, étiquette énergie D',
      'Bâtiment NORTH, étiquette énergie D',
    ]);
  });

  it('gives the focus to the map when the list is gone on close', async () => {
    const canvas = document.createElement('canvas');
    canvas.tabIndex = 0;
    document.body.append(canvas);
    fake.canvas = canvas;
    fake.features.push(drawn('NEAR', 1.5));
    render(<FranceMap />);
    emit('idle');
    openList();
    const choice = within(list()).getByRole('button', { name: /NEAR/ });
    choice.focus();
    fireEvent.click(choice);
    expect(await screen.findByText('NEAR')).toBeDefined();
    fake.zoom = 15;
    emit('idle');
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(document.activeElement).toBe(canvas);
    canvas.remove();
  });

  it('lists at most 20 buildings', () => {
    for (let index = 0; index < 25; index += 1) {
      fake.features.push(drawn(`B${index}`, 1.5 + index * 0.0001));
    }
    render(<FranceMap />);
    emit('idle');
    openList();
    expect(
      within(list()).getAllByRole('button', { name: /^Bâtiment / }),
    ).toHaveLength(20);
    expect(
      within(list()).getByText(
        '20 bâtiments visibles sur la carte, les plus proches du centre.',
      ),
    ).toBeDefined();
  });

  it('says when no building is drawn', () => {
    render(<FranceMap />);
    emit('idle');
    openList();
    expect(
      within(list()).getByText('Aucun bâtiment visible sur la carte.'),
    ).toBeDefined();
  });

  it('opens and outlines the chosen building, then gives the focus back on close', async () => {
    fake.features.push(drawn('NEAR', 1.5), drawn('FAR', 1.502));
    render(<FranceMap />);
    emit('load');
    emit('idle');
    openList();
    const choice = within(list()).getByRole('button', { name: /FAR/ });
    choice.focus();
    fireEvent.click(choice);
    expect(document.activeElement).toBe(panel());
    expect(await screen.findByText('FAR')).toBeDefined();
    expect(highlighted()).toEqual(['==', ['get', 'rnb_id'], 'FAR']);
    expect(choice.textContent).toBe(
      'Bâtiment FAR, étiquette énergie D, sélectionné',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(choice);
    expect(highlighted()).toEqual(['==', ['get', 'rnb_id'], '']);
  });

  it('outlines the building clicked on the map', async () => {
    render(<FranceMap />);
    emit('load');
    fake.features.push(drawn('CLICKED', 1.5));
    emit('click');
    expect(await screen.findByText('CLICKED')).toBeDefined();
    expect(fake.filters).toContainEqual({
      id: 'buildings-selected',
      filter: ['==', ['get', 'rnb_id'], 'CLICKED'],
    });
    expect(document.activeElement).not.toBe(panel());
    emit('idle');
    openList();
    expect(
      within(list()).getByRole('button', {
        name: 'Bâtiment CLICKED, étiquette énergie D, sélectionné',
      }),
    ).toBeDefined();
  });

  it('outlines a building selected before the map is ready', async () => {
    render(<FranceMap />);
    fake.features.push(drawn('EARLY', 1.5));
    emit('click');
    expect(await screen.findByText('EARLY')).toBeDefined();
    expect(fake.filters).toEqual([]);
    emit('load');
    expect(fake.layers.get('buildings-selected')).toMatchObject({
      filter: ['==', ['get', 'rnb_id'], 'EARLY'],
    });
  });
});
