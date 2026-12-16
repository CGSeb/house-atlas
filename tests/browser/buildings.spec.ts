import type { Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';
import {
  clickMap,
  mapColors,
  mapOverlays,
  openVisibleBuildings,
  waitForMapIdle,
} from './map.ts';

const FLOREAL_POSITION = '#18/43.614343/1.495622';
const FLOREAL_VIEW = `/carte${FLOREAL_POSITION}`;
const FLOREAL = { lon: 1.495622, lat: 43.614343 };
const NEIGHBOUR_WITHOUT_DIAGNOSIS = { lon: 1.495747, lat: 43.6142 };
const OUTSIDE_ANY_BUILDING = { lon: 1.495782, lat: 43.614103 };
const FLOREAL_ENTRY = '14 Rue Floréal, 31130 Balma, étiquette énergie D';
const FLOREAL_ADDRESS = '14 Rue Floréal, 31130 Balma (+3 adresses)';

async function expectMapDrawn(page: Page): Promise<void> {
  await waitForMapIdle(page);
  await expect
    .poll(() => mapColors(page, mapOverlays(page)))
    .toBeGreaterThanOrEqual(60);
}

test('Carte dessinée', async ({ page }) => {
  await page.goto(FLOREAL_VIEW);
  await expectMapDrawn(page);
});

test('Ancien lien vers la carte', async ({ page }) => {
  await page.goto(`/${FLOREAL_POSITION}`);
  await expect(page).toHaveURL(FLOREAL_VIEW);
  await expectMapDrawn(page);
});

test('Clic sur un bâtiment', async ({ page }) => {
  await page.goto(FLOREAL_VIEW);
  await waitForMapIdle(page);
  await clickMap(page, FLOREAL);
  const panel = page.getByRole('region', { name: 'Bâtiment sélectionné' });
  await expect(panel).toContainText('1K3ZEF251TEQ');
  await expect(panel).toContainText(FLOREAL_ADDRESS);
  await clickMap(page, OUTSIDE_ANY_BUILDING);
  await expect(page.getByText('Identifiant RNB')).toBeHidden();
});

test('Filtre', async ({ page }) => {
  const florealRequests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/buildings/1K3ZEF251TEQ')) {
      florealRequests.push(request.url());
    }
  });
  await page.goto(`/carte?dpe=A,B,C,E,F,G,aucun${FLOREAL_POSITION}`);
  await waitForMapIdle(page);
  const d = page
    .getByRole('group', { name: 'Étiquette énergie' })
    .getByRole('button', { name: 'D', exact: true });
  await expect(d).toHaveAttribute('aria-pressed', 'false');
  const list = await openVisibleBuildings(page);
  await expect(list.getByRole('listitem').first()).toBeVisible();
  await expect(list.getByRole('button', { name: FLOREAL_ENTRY })).toHaveCount(
    0,
  );
  await clickMap(page, FLOREAL);
  await clickMap(page, NEIGHBOUR_WITHOUT_DIAGNOSIS);
  const panel = page.getByRole('region', { name: 'Bâtiment sélectionné' });
  await expect(panel).toContainText('6MP32W9TEHX4');
  expect(florealRequests).toEqual([]);
  await d.click();
  await expect(d).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(FLOREAL_VIEW);
  await panel.getByRole('button', { name: 'Fermer' }).click();
  await expect(list.getByRole('button', { name: FLOREAL_ENTRY })).toBeVisible();
  await clickMap(page, FLOREAL);
  await expect(panel).toContainText('1K3ZEF251TEQ');
});

test('Liste au clavier', async ({ page }) => {
  await page.goto(FLOREAL_VIEW);
  await waitForMapIdle(page);
  const list = await openVisibleBuildings(page);
  const entry = list.getByRole('button', { name: FLOREAL_ENTRY });
  await entry.focus();
  await page.keyboard.press('Enter');
  const panel = page.getByRole('region', { name: 'Bâtiment sélectionné' });
  await expect(panel).toContainText(FLOREAL_ADDRESS);
  await expect
    .poll(() =>
      panel.evaluate((element) => element.contains(document.activeElement)),
    )
    .toBe(true);
});
