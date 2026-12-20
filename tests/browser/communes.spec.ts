import type { Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';
import { pagePoint, parseMapView } from '@house-atlas/verify/map-view.ts';
import {
  type Place,
  clickMap,
  mapPanel,
  mapRegion,
  pixelsOfColor,
  pixelsOfColorAlong,
  pixelsOfColorAround,
  flattenLinkedMap,
  waitForMapIdle,
} from './map.ts';

const COMMUNES_VIEW = '#11/43.57/1.48';
const BALMA_LABEL = { lon: 1.50316, lat: 43.61056 };
const BALMA_CLOSE_VIEW = '#15/43.61056/1.50316';
const OUTLINE = '#1c2b30';
const PILL_LIGHT = '#ffffff';
const PILL_INK = '#1c2b30';
const PILL_RADIUS_PX = 40;
const MIN_PILL_CHANGE = 100;
const MIN_EDGE_PIXELS = 60;
const BALMA_CORNERS = [
  { lon: 1.47984, lat: 43.57982 },
  { lon: 1.52754, lat: 43.64184 },
];
const BALMA_SOUTH_EDGE: [Place, Place] = [
  { lon: 1.47984, lat: 43.57982 },
  { lon: 1.52754, lat: 43.57982 },
];

const communeList = (page: Page) =>
  page.getByRole('navigation', { name: 'Communes visibles' });

const communePanel = (page: Page) =>
  page.getByRole('region', { name: 'Commune sélectionnée' });

test('Étiquettes des communes', async ({ page }) => {
  await page.goto(`/carte${COMMUNES_VIEW}`);
  await waitForMapIdle(page);
  await expect(communeList(page).getByRole('button')).toHaveText([
    'Balma',
    'Pechbusque',
  ]);
  await page.goto(`/carte${BALMA_CLOSE_VIEW}`);
  await waitForMapIdle(page);
  await expect(mapPanel(page)).toContainText('Vous regardez');
  await expect(communeList(page)).toHaveCount(0);
});

test('Clic sur une commune', async ({ page }) => {
  await page.goto(`/carte${COMMUNES_VIEW}`);
  await waitForMapIdle(page);
  await expect(communeList(page)).toBeVisible();
  const before = await pixelsOfColorAlong(page, OUTLINE, BALMA_SOUTH_EDGE);
  await clickMap(page, BALMA_LABEL);
  await expect(
    communePanel(page).getByRole('heading', { name: 'Balma', exact: true }),
  ).toBeVisible();
  await expect(communePanel(page)).toContainText('Commune · code Insee 31044');
  await expect(page).toHaveURL(`/carte?commune=31044${COMMUNES_VIEW}`);
  await expect(
    page.getByRole('region', { name: 'Quartier sélectionné' }),
  ).toHaveCount(0);
  await expect
    .poll(() => pixelsOfColorAlong(page, OUTLINE, BALMA_SOUTH_EDGE))
    .toBeGreaterThan(before + MIN_EDGE_PIXELS);
});

test('Lien direct vers une commune', async ({ page }) => {
  await page.goto(`/carte?commune=31044${COMMUNES_VIEW}`);
  await waitForMapIdle(page);
  await expect(
    communePanel(page).getByRole('heading', { name: 'Balma', exact: true }),
  ).toBeVisible();
});

test('Contour de la commune absent au zoom 15', async ({ page }) => {
  await page.goto(`/carte${BALMA_CLOSE_VIEW}`);
  await waitForMapIdle(page);
  const withoutSelection = await pixelsOfColor(page, OUTLINE);
  await page.goto(`/carte?commune=31044${BALMA_CLOSE_VIEW}`);
  await waitForMapIdle(page);
  await expect(
    communePanel(page).getByRole('heading', { name: 'Balma', exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL(`/carte?commune=31044${BALMA_CLOSE_VIEW}`);
  expect(await pixelsOfColor(page, OUTLINE)).toBeLessThanOrEqual(
    withoutSelection * 1.05,
  );
});

test('Voir sur la carte depuis la page de la commune', async ({ page }) => {
  await page.goto('/communes/31044');
  await page.getByRole('link', { name: 'Voir sur la carte' }).click();
  await waitForMapIdle(page);
  await flattenLinkedMap(page);
  await expect(page).toHaveURL(
    /\/carte\?commune=31044#(8|9|1[0-3])(\.\d+)?\/43\.6\d*\/1\.50\d*$/,
  );
  await expect(
    communePanel(page).getByRole('heading', { name: 'Balma', exact: true }),
  ).toBeVisible();
  await expect
    .poll(() => pixelsOfColorAlong(page, OUTLINE, BALMA_SOUTH_EDGE))
    .toBeGreaterThan(MIN_EDGE_PIXELS);
  const box = await mapRegion(page).boundingBox();
  if (box === null) {
    throw new Error('the map is not on the page');
  }
  const view = parseMapView(page.url());
  for (const corner of BALMA_CORNERS) {
    const point = pagePoint(view, box, corner);
    expect(point.x).toBeGreaterThanOrEqual(box.x);
    expect(point.x).toBeLessThanOrEqual(box.x + box.width);
    expect(point.y).toBeGreaterThanOrEqual(box.y);
    expect(point.y).toBeLessThanOrEqual(box.y + box.height);
  }
});

test('La pastille choisie passe à l’encre', async ({ page }) => {
  await page.goto(`/carte${COMMUNES_VIEW}`);
  await waitForMapIdle(page);
  await expect(communeList(page)).toBeVisible();
  const around = (hex: string) =>
    pixelsOfColorAround(page, hex, BALMA_LABEL, PILL_RADIUS_PX);
  const lightBefore = await around(PILL_LIGHT);
  const inkBefore = await around(PILL_INK);
  expect(lightBefore).toBeGreaterThan(MIN_PILL_CHANGE);
  await clickMap(page, BALMA_LABEL);
  await expect(communePanel(page)).toBeVisible();
  await expect
    .poll(() => around(PILL_INK))
    .toBeGreaterThan(inkBefore + MIN_PILL_CHANGE);
  expect(await around(PILL_LIGHT)).toBeLessThan(lightBefore);
});
