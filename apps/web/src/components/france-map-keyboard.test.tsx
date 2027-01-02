import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { emit, fake, resetFake } from '../../test/maplibre-fake';
import { FranceMap } from './france-map';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: vi.fn<(href: string) => void>() }),
}));

vi.mock('maplibre-gl', () => import('../../test/maplibre-fake'));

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
  height: 7.5,
  levelCount: 2,
  diagnosisDate: null,
  usage: null,
  addresses: [],
});

const list = (hidden = false): HTMLElement =>
  screen.getByRole('navigation', { name: 'Bâtiments visibles', hidden });

const SKIP_LINK = 'Parcourir les bâtiments visibles au clavier';

function openList(): void {
  fireEvent.click(screen.getByRole('link', { name: SKIP_LINK }));
}

const names = (): (string | null)[] =>
  within(list())
    .getAllByRole('listitem')
    .map((item) => item.textContent);

const panel = (): HTMLElement | null =>
  screen.queryByRole('region', { name: 'Bâtiment sélectionné' });

const OutlineFilterSchema = z.object({
  id: z.literal('buildings-selected'),
  filter: z.unknown(),
});

const highlighted = (): unknown =>
  fake.filters
    .map((entry) => OutlineFilterSchema.safeParse(entry))
    .findLast((parsed) => parsed.success)?.data?.filter;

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
    resetFake();
    vi.unstubAllGlobals();
  });

  it('lists nothing below zoom 16', () => {
    fake.zoom = 15.9;
    fake.features.push(drawn('NEAR', 1.5));
    render(<FranceMap />);
    emit('idle');
    expect(screen.queryByRole('link', { name: SKIP_LINK })).toBeNull();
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
    expect(names()).toEqual([
      'Bâtiment NEAR, étiquette énergie D',
      'Bâtiment FAR, aucun DPE publié',
    ]);
    expect(
      within(list()).getByText(/^2 bâtiments visibles sur la carte\./),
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
    expect(names()).toEqual([
      'Bâtiment EAST, étiquette énergie D',
      'Bâtiment NORTH, étiquette énergie D',
    ]);
  });

  it('gives the focus to the map when the list is gone on close', async () => {
    const { canvas } = fake;
    canvas.tabIndex = 0;
    document.body.append(canvas);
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
    expect(names()).toHaveLength(20);
    expect(
      within(list()).getByText(
        /^20 bâtiments visibles sur la carte, les plus proches du centre\./,
      ),
    ).toBeDefined();
  });

  it('shows no list when no building is drawn', () => {
    render(<FranceMap />);
    emit('idle');
    expect(screen.queryByRole('link', { name: SKIP_LINK })).toBeNull();
    expect(
      screen.queryByRole('navigation', { name: 'Bâtiments visibles' }),
    ).toBeNull();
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
    expect(choice.getAttribute('aria-current')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(choice);
    expect(highlighted()).toEqual(['==', ['get', 'rnb_id'], '']);
  });

  it('outlines the building clicked on the map', async () => {
    render(<FranceMap />);
    emit('load');
    fake.features.push(drawn('CLICKED', 1.5));
    emit('idle');
    openList();
    emit('click');
    expect(await screen.findByText('CLICKED')).toBeDefined();
    expect(fake.filters).toContainEqual({
      id: 'buildings-selected',
      filter: ['==', ['get', 'rnb_id'], 'CLICKED'],
    });
    expect(document.activeElement).not.toBe(panel());
    emit('idle');
    expect(
      within(list(true))
        .getByRole('button', { name: /CLICKED/, hidden: true })
        .getAttribute('aria-current'),
    ).toBe('true');
  });

  it('outlines a building selected before the map is ready', async () => {
    render(<FranceMap />);
    fake.features.push(drawn('EARLY', 1.5));
    emit('click');
    expect(await screen.findByText('EARLY')).toBeDefined();
    expect(fake.filters).toEqual([]);
    emit('load');
    expect(fake.layerFilters.get('buildings-selected')).toEqual([
      '==',
      ['get', 'rnb_id'],
      'EARLY',
    ]);
  });

  it('gives the focus to the map when the list leaves while holding it', () => {
    const { canvas } = fake;
    canvas.tabIndex = 0;
    document.body.append(canvas);
    fake.features.push(drawn('NEAR', 1.5));
    render(<FranceMap />);
    emit('idle');
    openList();
    within(list()).getByRole('button', { name: /NEAR/ }).focus();
    fake.zoom = 15;
    emit('idle');
    expect(document.activeElement).toBe(canvas);
    canvas.remove();
  });

  it('gives the focus to the panel each time its building is chosen in the list', async () => {
    fake.features.push(drawn('NEAR', 1.5));
    render(<FranceMap />);
    emit('idle');
    openList();
    const choice = within(list()).getByRole('button', { name: /NEAR/ });
    fireEvent.click(choice);
    expect(await screen.findByText('NEAR')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    choice.focus();
    fireEvent.click(choice);
    expect(document.activeElement).toBe(panel());
  });

  it('closes the panel with Escape and gives the focus back', async () => {
    fake.features.push(drawn('NEAR', 1.5));
    render(<FranceMap />);
    emit('idle');
    openList();
    const choice = within(list()).getByRole('button', { name: /NEAR/ });
    choice.focus();
    fireEvent.click(choice);
    expect(await screen.findByText('NEAR')).toBeDefined();
    const close = screen.getByRole('button', { name: 'Fermer' });
    const search = screen.getByRole('searchbox');
    search.focus();
    fireEvent.keyDown(search, { key: 'Escape' });
    expect(panel()).not.toBeNull();
    close.focus();
    fireEvent.keyDown(close, { key: 'Escape' });
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(choice);
  });
});
