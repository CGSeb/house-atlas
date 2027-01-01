import type { Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';
import {
  colorAt,
  flattenLinkedMap,
  mapOverlays,
  mapRegion,
  pixelsOfColor,
  pixelsOfColorAround,
  pixelsOfColorIn,
  waitForMapIdle,
} from './map.ts';

const PLAN_TILES = 'https://data.geopf.fr/tms/1.0.0/PLAN.IGN/{z}/{x}/{y}.pbf';
const IGN_WHITE = '#ffffff';
const PLAN_WITH_WHITE_GROUND = {
  version: 8,
  sources: {},
  layers: [
    {
      id: 'background',
      type: 'background',
      paint: { 'background-color': IGN_WHITE },
    },
  ],
};
const PLAN_WITH_FAILING_TILES = {
  version: 8,
  sources: { plan_ign: { type: 'vector', tiles: [PLAN_TILES], maxzoom: 18 } },
  layers: [
    {
      id: 'bckgrd',
      type: 'fill',
      source: 'plan_ign',
      'source-layer': 'fond_opaque',
      paint: { 'fill-color': IGN_WHITE },
    },
  ],
};
const COASTAL_LABEL_COLOR = '#e51f70';
const PLAN_WITH_COASTAL_LABEL = {
  ...PLAN_WITH_WHITE_GROUND,
  sources: {
    town: {
      type: 'geojson',
      data: {
        type: 'Feature',
        properties: {},
        geometry: { type: 'Point', coordinates: [5.944, 43.08] },
      },
    },
  },
  layers: [
    ...PLAN_WITH_WHITE_GROUND.layers,
    {
      id: 'town-name',
      type: 'symbol',
      source: 'town',
      layout: {
        'text-field': 'Saint-Mandrier-sur-Mer',
        'text-anchor': 'left',
        'text-font': ['sans-serif'],
        'text-size': 28,
      },
      paint: { 'text-color': COASTAL_LABEL_COLOR },
    },
  ],
};
const GROUND_GREEN = '#bcd3a6';
const OUTSIDE_FRANCE = [150, 171, 138];
const FRANCE_GROUND = [188, 211, 166];
const PAGE_BACKGROUND = '#f3f7f8';
const EXACTLY = 0;
const FLOREAL_VIEW = '/carte#17.5/43.614343/1.495622';

test.use({ colorScheme: 'dark' });

async function pixelsOfPageBackground(page: Page): Promise<number> {
  const png = await mapRegion(page).screenshot({ mask: mapOverlays(page) });
  return pixelsOfColorIn(page, png, PAGE_BACKGROUND, EXACTLY);
}

async function serveStyle(page: Page, style: unknown): Promise<void> {
  await page.route('https://data.geopf.fr/**/*.json', (route) =>
    route.fulfill({ json: style }),
  );
}

test('Le fond est assombri au-delà des frontières françaises', async ({
  page,
}) => {
  await serveStyle(page, PLAN_WITH_WHITE_GROUND);
  await page.goto('/carte#4.5/46.6/2.35');
  await waitForMapIdle(page);
  expect(await colorAt(page, { lon: 2.35, lat: 48.86 })).toEqual(FRANCE_GROUND);
  expect(await colorAt(page, { lon: 9.15, lat: 42.31 })).toEqual(FRANCE_GROUND);
  expect(await colorAt(page, { lon: 7.59, lat: 47.56 })).toEqual(
    OUTSIDE_FRANCE,
  );
  expect(await colorAt(page, { lon: 6.24, lat: 44.09 })).toEqual(FRANCE_GROUND);
});

test('Un nom de commune reste lisible là où il déborde sur la mer', async ({
  page,
}) => {
  await serveStyle(page, PLAN_WITH_COASTAL_LABEL);
  await page.goto('/carte#12/43.08/5.944');
  await waitForMapIdle(page);
  expect(
    await pixelsOfColorAround(
      page,
      COASTAL_LABEL_COLOR,
      { lon: 5.972, lat: 43.08 },
      24,
    ),
  ).toBeGreaterThan(20);
});

test('Le cadrage initial englobe la Bretagne et la Corse sur téléphone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await serveStyle(page, PLAN_WITH_WHITE_GROUND);
  await page.goto('/carte');
  await waitForMapIdle(page);
  await flattenLinkedMap(page);
  expect(await colorAt(page, { lon: -4.13, lat: 48.18 })).toEqual(
    FRANCE_GROUND,
  );
  expect(await colorAt(page, { lon: 9.15, lat: 42.31 })).toEqual(FRANCE_GROUND);
});

test('Sol vert du plan IGN', async ({ page }) => {
  await serveStyle(page, PLAN_WITH_WHITE_GROUND);
  await page.goto(FLOREAL_VIEW);
  await waitForMapIdle(page);
  expect(await pixelsOfColor(page, GROUND_GREEN)).toBeGreaterThan(20_000);
  expect(await pixelsOfColor(page, IGN_WHITE)).toBeLessThan(2_000);
});

test('Sol vert sous un morceau du plan IGN en échec', async ({ page }) => {
  const failedTiles: string[] = [];
  await serveStyle(page, PLAN_WITH_FAILING_TILES);
  await page.route('https://data.geopf.fr/tms/**', (route) => {
    failedTiles.push(route.request().url());
    return route.abort('failed');
  });
  await page.goto(FLOREAL_VIEW);
  await waitForMapIdle(page);
  expect(failedTiles.length).toBeGreaterThan(0);
  expect(await pixelsOfPageBackground(page)).toBe(0);
  expect(await pixelsOfColor(page, GROUND_GREEN)).toBeGreaterThan(20_000);
});
