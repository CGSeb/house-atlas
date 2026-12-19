import type { Locator } from '@playwright/test';
import { expect, test } from './fixtures.ts';
import {
  clickMap,
  colorsAbove,
  mapPanel,
  mapRegion,
  waitForMapIdle,
} from './map.ts';

const FLOREAL_VIEW = '/carte#18/43.614343/1.495622';
const FLOREAL = { lon: 1.495622, lat: 43.614343 };
const PHONE = { width: 390, height: 844 };

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (box === null) {
    throw new Error('the element is not on the page');
  }
  return box;
}

async function heightGap(locator: Locator, expected: number): Promise<number> {
  return Math.abs((await boxOf(locator)).height - expected);
}

test('Panneau à droite', async ({ page }) => {
  await page.goto(FLOREAL_VIEW);
  await waitForMapIdle(page);
  const panel = await boxOf(mapPanel(page));
  const map = await boxOf(mapRegion(page));
  expect(panel.x).toBeGreaterThanOrEqual(map.x + map.width);
  expect(Math.abs(panel.width - 400)).toBeLessThanOrEqual(2);
  await expect(mapPanel(page)).toContainText('Vous regardez');
  await expect(mapPanel(page)).toContainText('Balma · quartier IRIS');
});

test.describe('Sur téléphone', () => {
  test.use({ viewport: PHONE });

  test('Feuille sur téléphone', async ({ page }) => {
    await page.goto(FLOREAL_VIEW);
    await waitForMapIdle(page);
    const sheet = mapPanel(page);
    await expect.poll(() => heightGap(sheet, 128)).toBeLessThanOrEqual(2);
    const top = (await boxOf(sheet)).y;
    await expect.poll(() => colorsAbove(page, top)).toBeGreaterThanOrEqual(24);
    await clickMap(page, FLOREAL);
    await expect(
      page.getByRole('region', { name: 'Bâtiment sélectionné' }),
    ).toContainText('14 Rue Floréal (+3 adresses)');
    await expect
      .poll(async () =>
        heightGap(sheet, (await boxOf(page.getByRole('contentinfo'))).y / 2),
      )
      .toBeLessThanOrEqual(2);
  });
});
