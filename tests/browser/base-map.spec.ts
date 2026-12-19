import type { Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';
import {
  mapOverlays,
  mapRegion,
  pixelsOfColor,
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
const GROUND_GREEN = '#bcd3a6';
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
