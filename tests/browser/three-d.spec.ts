import type { Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';
import {
  mapOverlays,
  mapRegion,
  openVisibleBuildings,
  pixelsOfColor,
  pixelsOfColorIn,
  waitForMapIdle,
} from './map.ts';

const FLOREAL_POSITION = '#18/43.614343/1.495622';
const FLOREAL_VIEW = `/carte${FLOREAL_POSITION}`;
const FLOREAL_3D_VIEW = `${FLOREAL_VIEW}/0/45`;
const FLOREAL_60_VIEW = `${FLOREAL_VIEW}/0/60`;
const FLOREAL_FLAT_VIEW = `${FLOREAL_VIEW}/0/0`;
const FLOREAL_ENTRY = '14 Rue Floréal, 31130 Balma, étiquette énergie D';
const LABEL_D_ON_A_LIT_ROOF = '#f8e992';
const SELECTED = '#1c2b30';
const GROUND_OUTLINE = '#ffffff';
const OUTSIDE_ANY_BUILDING = { x: 0.8, y: 0.7 };
const SHADED = 30;
const LIT_ROOF_NOT_FLAT = 6;

function forceFlatButton(page: Page) {
  return mapRegion(page).getByRole('button', { name: 'Forcer la vue 2D' });
}

async function pixelsNear(
  page: Page,
  hex: string,
  tolerance = SHADED,
): Promise<number> {
  const png = await mapRegion(page).screenshot({ mask: mapOverlays(page) });
  return pixelsOfColorIn(page, png, hex, tolerance);
}

function labelDPixels(page: Page): Promise<number> {
  return pixelsNear(page, LABEL_D_ON_A_LIT_ROOF, LIT_ROOF_NOT_FLAT);
}

async function clickAt(page: Page, x: number, y: number): Promise<void> {
  const box = await mapRegion(page).boundingBox();
  if (box === null) {
    throw new Error('the map is not on the page');
  }
  await page.mouse.click(box.x + box.width * x, box.y + box.height * y);
}

async function centerOf(page: Page): Promise<{ x: number; y: number }> {
  const box = await mapRegion(page).boundingBox();
  if (box === null) {
    throw new Error('the map is not on the page');
  }
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function dragUp(page: Page, distance: number): Promise<void> {
  const { x, y } = await centerOf(page);
  await page.mouse.move(x, y);
  await page.mouse.down({ button: 'right' });
  await page.mouse.move(x, y - distance, { steps: 10 });
  await page.mouse.up({ button: 'right' });
  await waitForMapIdle(page);
}

function watchBuildingRequests(page: Page, rnbId: string): string[] {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith(`/buildings/${rnbId}`)) {
      requests.push(request.url());
    }
  });
  return requests;
}

test('Forcer la vue 2D, à plat puis en volume, se souvient du choix', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FLOREAL_VIEW);
  await waitForMapIdle(page);
  await expect(page).toHaveURL(/\/0\/45$/);
  await expect(forceFlatButton(page)).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => labelDPixels(page)).toBeGreaterThan(2000);
  const inkBefore = await pixelsNear(page, SELECTED);
  const whiteBefore = await pixelsOfColor(page, GROUND_OUTLINE);
  await clickAt(page, 0.5, 0.5);
  const panel = page.getByRole('region', { name: 'Bâtiment sélectionné' });
  await expect(panel).toContainText('14 Rue Floréal');
  await expect(panel).toContainText('Hauteurenviron 3 m');
  await expect
    .poll(() => pixelsNear(page, SELECTED))
    .toBeGreaterThan(inkBefore + 1000);
  await expect
    .poll(() => pixelsOfColor(page, GROUND_OUTLINE))
    .toBeGreaterThan(whiteBefore + 40);
  await clickAt(page, OUTSIDE_ANY_BUILDING.x, OUTSIDE_ANY_BUILDING.y);
  await expect(panel).toBeHidden();
  await expect.poll(() => pixelsNear(page, SELECTED)).toBe(inkBefore);
  await expect
    .poll(() => pixelsOfColor(page, GROUND_OUTLINE))
    .toBe(whiteBefore);
  await clickAt(page, 0.5, 0.5);
  await expect(panel).toContainText('14 Rue Floréal');
  await panel.getByRole('button', { name: 'Fermer' }).click();
  const list = await openVisibleBuildings(page);
  await expect(list.getByRole('button', { name: FLOREAL_ENTRY })).toBeVisible();
  await forceFlatButton(page).click();
  await expect(page).toHaveURL(FLOREAL_VIEW);
  await expect(forceFlatButton(page)).toHaveAttribute('aria-pressed', 'true');
  await waitForMapIdle(page);
  await expect.poll(() => labelDPixels(page)).toBe(0);
  await forceFlatButton(page).click();
  await expect(page).toHaveURL(FLOREAL_3D_VIEW);
  await expect(forceFlatButton(page)).toHaveAttribute('aria-pressed', 'false');
  await waitForMapIdle(page);
  await expect.poll(() => labelDPixels(page)).toBeGreaterThan(2000);
  await page.reload();
  await waitForMapIdle(page);
  await expect(page).toHaveURL(FLOREAL_3D_VIEW);
  await expect(forceFlatButton(page)).toHaveAttribute('aria-pressed', 'false');
  await forceFlatButton(page).click();
  await expect(page).toHaveURL(FLOREAL_VIEW);
  await page.reload();
  await waitForMapIdle(page);
  await expect(page).toHaveURL(FLOREAL_VIEW);
  await expect(forceFlatButton(page)).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => labelDPixels(page)).toBe(0);
});

test('Filtre en 3D', async ({ page }) => {
  const florealRequests = watchBuildingRequests(page, '1K3ZEF251TEQ');
  await page.goto(`/carte?dpe=A,B,C,E,F,G,aucun${FLOREAL_60_VIEW}`);
  await waitForMapIdle(page);
  expect(await labelDPixels(page)).toBe(0);
  await clickAt(page, 0.5, 0.5);
  await clickAt(page, 0.49, 0.76);
  const panel = page.getByRole('region', { name: 'Bâtiment sélectionné' });
  await expect(panel).toContainText('Construction');
  await expect(panel).not.toContainText('14 Rue Floréal');
  expect(florealRequests).toEqual([]);
});

test('Lien en 3D, boussole et clavier', async ({ page }) => {
  await page.goto(`${FLOREAL_VIEW}/30/60`);
  await waitForMapIdle(page);
  await expect(forceFlatButton(page)).toHaveAttribute('aria-pressed', 'false');
  await page.locator('.maplibregl-ctrl-compass').click();
  await expect(page).toHaveURL(`${FLOREAL_VIEW}/0/60`);
  await expect(forceFlatButton(page)).toHaveAttribute('aria-pressed', 'false');
  await page.locator('.maplibregl-ctrl-compass').focus();
  await page.keyboard.press('Tab');
  await expect(forceFlatButton(page)).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(FLOREAL_VIEW);
  await expect(forceFlatButton(page)).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(FLOREAL_3D_VIEW);
  await expect(forceFlatButton(page)).toHaveAttribute('aria-pressed', 'false');
});

test('La carte sans position ou avec une position invalide s’ouvre à plat', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/carte');
  await waitForMapIdle(page);
  await expect(page).toHaveURL(/\/carte#[\d.]+\/-?[\d.]+\/-?[\d.]+$/);
  await expect(forceFlatButton(page)).toHaveAttribute('aria-pressed', 'false');
  const flatPosition = new URL(page.url()).hash;
  await page.goto(`${FLOREAL_VIEW}/0/75`);
  await waitForMapIdle(page);
  await expect(
    page.getByRole('button', { name: 'Les maisons' }),
  ).toHaveAttribute('aria-pressed', 'false');
  expect(await labelDPixels(page)).toBe(0);
  await expect(forceFlatButton(page)).toHaveAttribute('aria-pressed', 'false');
  await page.goto('/carte');
  await waitForMapIdle(page);
  await expect(page).toHaveURL(`/carte${flatPosition}`);
});

test('Le seuil 16 bascule entre le plat et la 3D, par la recherche puis les boutons de zoom', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/carte#15/43.614343/1.495622');
  await waitForMapIdle(page);
  await expect(page).toHaveURL(/\/carte#15\/43\.6143\d*\/1\.4956\d*$/);
  await expect(forceFlatButton(page)).toHaveAttribute('aria-pressed', 'false');
  expect(await labelDPixels(page)).toBe(0);
  await page
    .getByRole('searchbox', { name: 'Rechercher une adresse' })
    .fill('14 rue floreal');
  await page
    .getByRole('list', { name: 'Adresses proposées' })
    .getByRole('button', { name: '14 Rue Floréal, 31130 Balma' })
    .click();
  await waitForMapIdle(page);
  await expect(page).toHaveURL(/\/0\/45$/);
  await expect.poll(() => labelDPixels(page)).toBeGreaterThan(2000);
  for (let i = 0; i < 3; i += 1) {
    await page.locator('.maplibregl-ctrl-zoom-out').click();
    await waitForMapIdle(page);
  }
  await expect(page).toHaveURL(
    /\/carte#1[0-5](\.\d+)?\/43\.614\d*\/1\.495\d*$/,
  );
  await expect.poll(() => labelDPixels(page)).toBe(0);
  for (let i = 0; i < 3; i += 1) {
    await page.locator('.maplibregl-ctrl-zoom-in').click();
    await waitForMapIdle(page);
  }
  await expect(page).toHaveURL(/\/0\/45$/);
  await expect.poll(() => labelDPixels(page)).toBeGreaterThan(2000);
});

test('Les gestes d’inclinaison restent possibles dès le zoom 16 en mode automatique', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FLOREAL_FLAT_VIEW);
  await waitForMapIdle(page);
  await expect(page).toHaveURL(FLOREAL_VIEW);
  expect(await labelDPixels(page)).toBe(0);
  await dragUp(page, 150);
  await expect(page).toHaveURL(
    /\/carte#18\/43\.6143\d*\/1\.4956\d*\/-?[\d.]+\/[1-6]?[\d.]+$/,
  );
  await expect.poll(() => labelDPixels(page)).toBeGreaterThan(2000);
  await page.goto('/carte#15/43.614343/1.495622/0/50');
  await waitForMapIdle(page);
  await expect(page).toHaveURL(/\/carte#15\/43\.6143\d*\/1\.4956\d*$/);
  expect(await labelDPixels(page)).toBe(0);
  await dragUp(page, 150);
  await expect(page).toHaveURL(/\/carte#15\/43\.6143\d*\/1\.4956\d*$/);
  expect(await labelDPixels(page)).toBe(0);
});

test('Passage aux quartiers sans animation sur une carte stable', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FLOREAL_3D_VIEW);
  await waitForMapIdle(page);
  const pressedAfterClick = await page
    .getByRole('button', { name: 'Les quartiers' })
    .evaluate(async (button) => {
      if (button instanceof HTMLElement) button.click();
      await new Promise(requestAnimationFrame);
      return button.getAttribute('aria-pressed');
    });
  expect(pressedAfterClick).toBe('true');
});

test('Aller-retour maisons et quartiers avec sélection et filtre', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FLOREAL_3D_VIEW);
  await waitForMapIdle(page);
  await page.getByRole('button', { name: 'A', exact: true }).click();
  await page.getByRole('button', { name: 'D', exact: true }).click();
  await clickAt(page, 0.5, 0.5);
  const panel = page.getByRole('region', { name: 'Bâtiment sélectionné' });
  await expect(panel).toContainText('14 Rue Floréal');
  const neighbourhoods = page.getByRole('button', { name: 'Les quartiers' });
  await neighbourhoods.click();
  await expect(neighbourhoods).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/dpe=A,D#12\.5\/43\.6143\d*\/1\.4956\d*$/);
  await waitForMapIdle(page);
  await expect(panel).toContainText('14 Rue Floréal');
  await page.getByRole('button', { name: 'Les maisons' }).click();
  await expect(page).toHaveURL(/dpe=A,D#16\/43\.61434\d*\/1\.49562\d*\/0\/45$/);
  await waitForMapIdle(page);
  await expect(panel).toContainText('14 Rue Floréal');
  await expect(
    page.getByRole('button', { name: 'A', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
});
