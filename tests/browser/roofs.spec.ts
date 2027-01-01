import type { Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';
import { mapRegion, pointsOfColorIn, waitForMapIdle } from './map.ts';

const FLOREAL_3D_VIEW = '/carte#18/43.614343/1.495622/0/60';
const FLOREAL_WITHOUT_D =
  '/carte?dpe=A,B,C,E,F,G,aucun#18/43.614343/1.495622/0/60';
const D_ROOF = '#f8e992';
const ROOF_TOLERANCE = 6;
const BEIGE_WALL = '#a0968b';
const WALL_TOLERANCE = 20;
const WALL_COLUMN_DEPTH_PX = 120;
const WALL_COLUMN_WIDTH_PX = 4;

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

async function regionBox(page: Page): Promise<Box> {
  const box = await mapRegion(page).boundingBox();
  if (box === null) throw new Error('the map is not on the page');
  return { x: box.x, y: box.y, width: box.width, height: box.height };
}

function wallColumn(roofPoint: { x: number; y: number }): Box {
  return {
    x: roofPoint.x,
    y: roofPoint.y + 4,
    width: WALL_COLUMN_WIDTH_PX,
    height: WALL_COLUMN_DEPTH_PX,
  };
}

async function countOf(
  page: Page,
  hex: string,
  tolerance: number,
  box: Box,
): Promise<number> {
  return (await pointsOfColorIn(page, hex, tolerance, box)).length;
}

const FLAT_3D_VIEW = '/carte#18/43.52089/1.451481/0/60';
const INK = '#1c2b30';
const INK_TOLERANCE = 8;
const CENTRE_RADIUS_PX = 60;
const FOOTPRINT_RADIUS_PX = 18;
const ABSENT_WALL_PIXELS = 50;

async function centreBox(page: Page, radius: number): Promise<Box> {
  const box = await regionBox(page);
  return {
    x: box.x + box.width / 2 - radius,
    y: box.y + box.height / 2 - radius,
    width: 2 * radius,
    height: 2 * radius,
  };
}

async function rotateHorizontally(page: Page, distance: number): Promise<void> {
  const box = await page
    .getByRole('region', { name: 'Carte de France' })
    .boundingBox();
  if (box === null) throw new Error('the map is not on the page');
  const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(centre.x, centre.y);
  await page.mouse.down({ button: 'right' });
  await page.mouse.move(centre.x + distance, centre.y, { steps: 10 });
  await page.mouse.up({ button: 'right' });
  await waitForMapIdle(page);
}

test('En vue inclinée, le toit porte la couleur du bâtiment et le mur un beige neutre, avant puis après sélection', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FLOREAL_3D_VIEW);
  await waitForMapIdle(page);
  const ground = await regionBox(page);
  const roofs = await pointsOfColorIn(page, D_ROOF, ROOF_TOLERANCE, ground);
  expect(roofs.length).toBeGreaterThan(0);
  const roofPoint = roofs[0] ?? { x: 0, y: 0 };
  const walls = await pointsOfColorIn(
    page,
    BEIGE_WALL,
    WALL_TOLERANCE,
    wallColumn(roofPoint),
  );
  expect(walls.length).toBeGreaterThan(0);
  const wallPoint = walls[0] ?? { x: 0, y: 0 };
  expect(wallPoint.y).toBeGreaterThan(roofPoint.y);

  await page.mouse.click(roofPoint.x, roofPoint.y);
  const panel = page.getByRole('region', { name: 'Bâtiment sélectionné' });
  await expect(panel).toBeVisible();
  const afterRoofClick = await panel.evaluate((element) => element.textContent);
  await expect
    .poll(() => countOf(page, D_ROOF, ROOF_TOLERANCE, ground))
    .toBeGreaterThan(0);
  await page.mouse.click(wallPoint.x, wallPoint.y);
  await expect(panel).toBeVisible();
  await expect(panel).toHaveText(afterRoofClick ?? '');
  await panel.getByRole('button', { name: 'Fermer' }).click();
  await expect(panel).toBeHidden();
  await expect
    .poll(() =>
      countOf(page, BEIGE_WALL, WALL_TOLERANCE, wallColumn(roofPoint)),
    )
    .toBe(walls.length);
});

test('Un filtre qui masque un bâtiment masque son toit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FLOREAL_WITHOUT_D);
  await waitForMapIdle(page);
  const ground = await regionBox(page);
  expect(await countOf(page, D_ROOF, ROOF_TOLERANCE, ground)).toBe(0);
  expect(
    await countOf(page, BEIGE_WALL, WALL_TOLERANCE, ground),
  ).toBeGreaterThan(0);
});

test('Rotation, zoom puis écran étroit gardent le toit solidaire du volume', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(FLOREAL_3D_VIEW);
  await waitForMapIdle(page);
  await rotateHorizontally(page, 200);
  const bearing = new URL(page.url()).hash.split('/')[3];
  expect(bearing).not.toBe('0');
  for (let i = 0; i < 2; i += 1) {
    await page.locator('.maplibregl-ctrl-zoom-in').click();
    await waitForMapIdle(page);
  }
  for (let i = 0; i < 2; i += 1) {
    await page.locator('.maplibregl-ctrl-zoom-out').click();
    await waitForMapIdle(page);
  }
  const ground = await regionBox(page);
  expect(await countOf(page, D_ROOF, ROOF_TOLERANCE, ground)).toBeGreaterThan(
    0,
  );
  expect(
    await countOf(page, BEIGE_WALL, WALL_TOLERANCE, ground),
  ).toBeGreaterThan(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await waitForMapIdle(page);
  const narrowGround = await regionBox(page);
  expect(
    await countOf(page, D_ROOF, ROOF_TOLERANCE, narrowGround),
  ).toBeGreaterThan(0);
  expect(
    await countOf(page, BEIGE_WALL, WALL_TOLERANCE, narrowGround),
  ).toBeGreaterThan(0);
});

test('Un bâtiment sans hauteur exploitable reste à plat en vue inclinée', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FLAT_3D_VIEW);
  await waitForMapIdle(page);
  const tight = await centreBox(page, FOOTPRINT_RADIUS_PX);
  expect(await countOf(page, BEIGE_WALL, WALL_TOLERANCE, tight)).toBeLessThan(
    ABSENT_WALL_PIXELS,
  );
  const box = await centreBox(page, CENTRE_RADIUS_PX);
  const inkBefore = await countOf(page, INK, INK_TOLERANCE, box);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  const panel = page.getByRole('region', { name: 'Bâtiment sélectionné' });
  await expect(panel).toBeVisible();
  await expect
    .poll(() => countOf(page, INK, INK_TOLERANCE, box))
    .toBeGreaterThan(inkBefore);
  await panel.getByRole('button', { name: 'Fermer' }).click();
  await expect(panel).toBeHidden();
  await expect
    .poll(() => countOf(page, INK, INK_TOLERANCE, box))
    .toBe(inkBefore);
});
