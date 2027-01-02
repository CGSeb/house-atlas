import type { Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';
import {
  clickMap,
  colorAt,
  mapColors,
  mapOverlays,
  openVisibleBuildings,
  pixelsOfColor,
  pixelsOfColorAround,
  waitForMapIdle,
} from './map.ts';

const FLOREAL_POSITION = '#18/43.614343/1.495622';
const FLOREAL_VIEW = `/carte${FLOREAL_POSITION}`;
const FLOREAL_FLAT_VIEW = `${FLOREAL_VIEW}/0/0`;
const FLOREAL = { lon: 1.495622, lat: 43.614343 };
const FLOREAL_SAMPLE = { lon: 1.495622 - 0.000107, lat: 43.614343 - 0.0000253 };
const NEIGHBOUR_WITHOUT_DIAGNOSIS = { lon: 1.495747, lat: 43.6142 };
const OUTSIDE_ANY_BUILDING = { lon: 1.495782, lat: 43.614103 };
const FLOREAL_ENTRY = '14 Rue Floréal, 31130 Balma, étiquette énergie D';
const FLOREAL_ADDRESS = '14 Rue Floréal (+3 adresses)';
const GERMINAL_ADDRESS = '17 Rue Germinal';
const SELECTED_OUTLINE = '#1c2b30';

function watchBuildingRequests(page: Page, rnbId: string): string[] {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith(`/buildings/${rnbId}`)) {
      requests.push(request.url());
    }
  });
  return requests;
}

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
  await expect(page).toHaveURL(`${FLOREAL_VIEW}/0/45`);
  await expectMapDrawn(page);
});

test('Clic sur un bâtiment', async ({ page }) => {
  await page.goto(FLOREAL_FLAT_VIEW);
  await waitForMapIdle(page);
  await clickMap(page, FLOREAL);
  const panel = page.getByRole('region', { name: 'Bâtiment sélectionné' });
  await expect(
    panel.getByRole('heading', { name: FLOREAL_ADDRESS }),
  ).toBeVisible();
  await expect(panel).toContainText('Le bâtiment');
  await expect(panel).toContainText('Étiquette D');
  await expect(panel).toContainText('Diagnostic du 18/04/2023.');
  await expect(
    panel.getByRole('link', { name: 'Ouvrir la fiche' }),
  ).toBeVisible();
  await expect(panel).not.toContainText('1K3ZEF251TEQ');
  await clickMap(page, OUTSIDE_ANY_BUILDING);
  await expect(panel).toBeHidden();
});

test('Le passage 13 → 14 → 15 et retour dessine les bâtiments et garde la sélection', async ({
  page,
}) => {
  await page.goto('/carte#14/43.614343/1.495622');
  await waitForMapIdle(page);
  await expectMapDrawn(page);
  const panel = page.getByRole('region', { name: 'Bâtiment sélectionné' });
  await clickMap(page, FLOREAL);
  await expect(panel).toContainText(FLOREAL_ADDRESS);
  await page.locator('.maplibregl-ctrl-zoom-out').click();
  await waitForMapIdle(page);
  await clickMap(page, FLOREAL);
  await expect(panel).toBeHidden();
  await page.locator('.maplibregl-ctrl-zoom-in').click();
  await waitForMapIdle(page);
  await clickMap(page, FLOREAL);
  await expect(panel).toContainText(FLOREAL_ADDRESS);
  await page.locator('.maplibregl-ctrl-zoom-in').click();
  await waitForMapIdle(page);
  await clickMap(page, FLOREAL);
  await expect(panel).toContainText(FLOREAL_ADDRESS);
});

test('À 14 et 15, les tuiles des bâtiments sont demandées une seule fois', async ({
  page,
}) => {
  let requests: string[] = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith('/tiles/building_map/')) requests.push(path);
  });
  for (const zoom of [14, 15]) {
    requests = [];
    await page.goto(`/carte#${zoom}/43.614343/1.495622`);
    await waitForMapIdle(page);
    expect(requests.length).toBeGreaterThan(0);
    expect(new Set(requests).size).toBe(requests.length);
    expect(
      requests.filter(
        (path) => !path.startsWith(`/tiles/building_map/${zoom}/`),
      ),
    ).toEqual([]);
  }
});

test('Filtre', async ({ page }) => {
  const florealRequests = watchBuildingRequests(page, '1K3ZEF251TEQ');
  await page.goto(`/carte?dpe=A,B,C,E,F,G,aucun${FLOREAL_POSITION}/0/0`);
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
  await expect(panel).toContainText(GERMINAL_ADDRESS);
  await expect(panel).toContainText('La maison');
  await expect(panel).toContainText('Aucun DPE publié');
  await expect(
    panel.getByRole('link', { name: 'Ouvrir la maison' }),
  ).toBeVisible();
  expect(florealRequests).toEqual([]);
  await d.click();
  await expect(d).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(FLOREAL_VIEW);
  await panel.getByRole('button', { name: 'Fermer' }).click();
  await expect(list.getByRole('button', { name: FLOREAL_ENTRY })).toBeVisible();
  await clickMap(page, FLOREAL);
  await expect(panel).toContainText(FLOREAL_ADDRESS);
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

test('Contour du bâtiment sélectionné', async ({ page }) => {
  await page.goto(FLOREAL_FLAT_VIEW);
  await waitForMapIdle(page);
  const before = await pixelsOfColor(page, SELECTED_OUTLINE);
  await clickMap(page, FLOREAL);
  await expect(
    page.getByRole('region', { name: 'Bâtiment sélectionné' }),
  ).toContainText(FLOREAL_ADDRESS);
  await expect
    .poll(() => pixelsOfColor(page, SELECTED_OUTLINE))
    .toBeGreaterThan(before + 100);
});

test('Filtre par période et sans DPE', async ({ page }) => {
  const florealRequests = watchBuildingRequests(page, '1K3ZEF251TEQ');
  await page.goto(`/carte?dpe=aucun&periode=inconnue${FLOREAL_POSITION}/0/0`);
  await waitForMapIdle(page);
  await clickMap(page, FLOREAL);
  await clickMap(page, NEIGHBOUR_WITHOUT_DIAGNOSIS);
  const panel = page.getByRole('region', { name: 'Bâtiment sélectionné' });
  await expect(panel).toContainText(GERMINAL_ADDRESS);
  expect(florealRequests).toEqual([]);
  await panel.getByRole('button', { name: 'Fermer' }).click();
  await page.getByRole('button', { name: 'Filtres' }).focus();
  await page.keyboard.press('Enter');
  const period = page.getByRole('checkbox', { name: '1975 à 2000' });
  await period.focus();
  await page.keyboard.press('Space');
  await expect(period).toBeChecked();
  await page
    .getByRole('group', { name: 'Étiquette énergie' })
    .getByRole('button', { name: 'D', exact: true })
    .focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(
    `/carte?dpe=D,aucun&periode=1975-2000,inconnue${FLOREAL_POSITION}`,
  );
  const list = await openVisibleBuildings(page);
  await expect(list.getByRole('button', { name: FLOREAL_ENTRY })).toBeVisible();
});

test('DPE neufs sur la carte', async ({ page }) => {
  await page.goto('/carte?dpe=A#18/43.611548/1.505142');
  await waitForMapIdle(page);
  const withNewDiagnosis = await openVisibleBuildings(page);
  await expect(
    withNewDiagnosis.getByRole('button', {
      name: '4 Chemin de Sironis, 31130 Balma, étiquette énergie A',
    }),
  ).toBeVisible();
  await page.goto('/carte?dpe=aucun#18/43.612098/1.518929');
  await waitForMapIdle(page);
  const withTypedNumber = await openVisibleBuildings(page);
  await expect(
    withTypedNumber.getByRole('button', {
      name: '11 Rue de la Bouscare, 31130 Balma, aucun DPE publié',
    }),
  ).toBeVisible();
});

const BASE_MAP_UNDER_FLOREAL = [195, 165, 190] as const;
const COLOR_GAP = 12;

function expectBlend(
  actual: readonly number[],
  building: readonly [number, number, number],
): void {
  building.forEach((value, channel) => {
    const base = BASE_MAP_UNDER_FLOREAL[channel] ?? 0;
    expect(
      Math.abs((actual[channel] ?? 0) - (value * 0.8 + base * 0.2)),
    ).toBeLessThanOrEqual(COLOR_GAP);
  });
}

test('Couleur des bâtiments', async ({ page }) => {
  await page.goto(FLOREAL_FLAT_VIEW);
  await waitForMapIdle(page);
  expectBlend(await colorAt(page, FLOREAL_SAMPLE), [0xf1, 0xe2, 0x83]);
  expectBlend(
    await colorAt(page, NEIGHBOUR_WITHOUT_DIAGNOSIS),
    [0xfb, 0xf7, 0xef],
  );
});

const OUTLINE_BLEND = '#3d434c';
const OUTLINE_SEARCH_RADIUS_PX = 80;
const MIN_OUTLINE_PIXELS = 20;

test('Contour encre des bâtiments à plat', async ({ page }) => {
  await page.goto(FLOREAL_FLAT_VIEW);
  await waitForMapIdle(page);
  expect(
    await pixelsOfColorAround(
      page,
      OUTLINE_BLEND,
      FLOREAL,
      OUTLINE_SEARCH_RADIUS_PX,
    ),
  ).toBeGreaterThan(MIN_OUTLINE_PIXELS);
});
