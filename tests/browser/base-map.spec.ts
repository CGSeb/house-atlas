import type { Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';
import {
  mapOverlays,
  mapRegion,
  pixelsOfColor,
  pixelsOfColorIn,
  waitForMapIdle,
} from './map.ts';

const PLAN_WITHOUT_TILES = { version: 8, sources: {}, layers: [] };
const IGN_WHITE = '#ffffff';
const PAGE_BACKGROUND = '#f3f7f8';
const EXACTLY = 0;

test.use({ colorScheme: 'dark' });

async function pixelsOfPageBackground(page: Page): Promise<number> {
  const png = await mapRegion(page).screenshot({ mask: mapOverlays(page) });
  return pixelsOfColorIn(page, png, PAGE_BACKGROUND, EXACTLY);
}

test('Fond blanc sous une tuile manquante du plan IGN', async ({ page }) => {
  await page.route('https://data.geopf.fr/**/*.json', (route) =>
    route.fulfill({ json: PLAN_WITHOUT_TILES }),
  );
  await page.goto('/carte#17.5/43.614343/1.495622');
  await waitForMapIdle(page);
  expect(await pixelsOfPageBackground(page)).toBe(0);
  expect(await pixelsOfColor(page, IGN_WHITE)).toBeGreaterThan(20_000);
});
