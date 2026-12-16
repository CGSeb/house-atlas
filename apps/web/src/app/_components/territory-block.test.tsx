import type { Territory } from '@house-atlas/shared';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { emit, fake, resetFake } from '../../../test/maplibre-fake';
import { TerritoryBlock } from './territory-block';

vi.mock('maplibre-gl', () => import('../../../test/maplibre-fake'));

const IGN_PLAN =
  'https://data.geopf.fr/annexes/ressources/vectorTiles/styles/PLAN.IGN/standard.json';

const TERRITORY: Territory = {
  neighbourhoods: 2,
  buildings: 7186,
  diagnoses: 4078,
  outline: {
    viewBox: '160300 -5405286 3340 1537',
    zones: [
      {
        code: '310440101',
        name: 'Centre',
        path: 'M 160300 -5405286 L 161000 -5405286 L 161000 -5404000 Z',
      },
      {
        code: '314110000',
        name: 'Pechbusque',
        path: 'M 162000 -5405286 L 163000 -5405286 L 163000 -5404000 Z',
      },
    ],
  },
};

const TERRITORY_BOUNDS = [
  [expect.closeTo(1.43636, 5), expect.closeTo(43.599, 5)],
  [expect.closeTo(1.46789, 5), expect.closeTo(43.61264, 5)],
];

function answering(territory: Response | Error): void {
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>(() =>
      territory instanceof Error
        ? Promise.reject(territory)
        : Promise.resolve(territory),
    ),
  );
}

async function showBlock(territory: Response | Error): Promise<void> {
  answering(territory);
  render(await TerritoryBlock());
  await act(async () => {
    await vi.dynamicImportSettled();
  });
}

const block = () =>
  screen.getByRole('region', { name: 'Explorer le territoire pilote' });

const plan = () =>
  within(block()).queryByRole('img', { name: 'Plan du territoire pilote' });

const neighbourhoodOutline = () =>
  within(block()).queryByRole('img', {
    name: 'Contour des quartiers du territoire pilote',
  });

describe('the IGN plan alone on the pilot territory of the home page', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  it('shows a still IGN plan framed on the whole territory, without any neighbourhood outline', async () => {
    await showBlock(Response.json(TERRITORY));

    expect(fake.options).toEqual([
      expect.objectContaining({
        style: IGN_PLAN,
        interactive: false,
        attributionControl: false,
      }),
    ]);
    expect(fake.options[0]).toMatchObject({ bounds: TERRITORY_BOUNDS });
    expect(plan()?.parentElement?.className).toContain('bg-surface-sunken');
    expect(neighbourhoodOutline()).toBeNull();
    expect(block().querySelectorAll('path')).toHaveLength(0);
  });

  it('shows the plan area before the map library is loaded', async () => {
    answering(Response.json(TERRITORY));
    vi.resetModules();
    const { TerritoryBlock: freshBlock } = await import('./territory-block');

    render(await freshBlock());

    expect(plan()).not.toBeNull();
    expect(fake.options).toEqual([]);
    await act(async () => {
      await vi.dynamicImportSettled();
    });
    expect(fake.options).toHaveLength(1);
  });

  it('keeps the map inside the plan out of what screen readers read', async () => {
    await showBlock(Response.json(TERRITORY));

    const [map] = document.querySelectorAll('[aria-hidden="true"]');
    expect(map?.nextElementSibling).toBe(plan());
  });

  it('frames the territory again when the block is resized', async () => {
    await showBlock(Response.json(TERRITORY));

    emit('resize');

    expect(fake.fits).toEqual([
      { bounds: TERRITORY_BOUNDS, options: { animate: false } },
    ]);
  });

  it('keeps the empty plan area in place when the map cannot be created', async () => {
    fake.creationError = new Error('Failed to initialize WebGL');

    await showBlock(Response.json(TERRITORY));

    expect(fake.options).toEqual([]);
    expect(plan()?.parentElement?.className).toContain('bg-surface-sunken');
    expect(plan()?.childElementCount).toBe(0);
    expect(block().querySelectorAll('path, canvas')).toHaveLength(0);
    expect(screen.getByRole('link', { name: 'Ouvrir la carte' })).toBeDefined();
  });

  it.each([
    [
      'the territory has no outline',
      Response.json({ ...TERRITORY, outline: null }),
    ],
    [
      'the outline has no zone',
      Response.json({ ...TERRITORY, outline: { viewBox: '', zones: [] } }),
    ],
    [
      'the outline has no coordinates',
      Response.json({
        ...TERRITORY,
        outline: {
          viewBox: '',
          zones: [{ code: '310440101', name: 'Centre', path: 'M Z' }],
        },
      }),
    ],
    ['the territory fails', new Response(null, { status: 500 })],
    ['the territory does not answer', new Error('offline')],
  ])('shows no plan area when %s', async (_, response) => {
    await showBlock(response);

    expect(fake.options).toEqual([]);
    expect(plan()).toBeNull();
  });
});
