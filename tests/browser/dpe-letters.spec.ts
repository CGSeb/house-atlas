import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';
import {
  clickMap,
  colorAt,
  mapRegion,
  pointsOfColorIn,
  waitForMapIdle,
} from './map.ts';

const FLOREAL_SAMPLE = { lon: 1.495622 - 0.000107, lat: 43.614343 - 0.0000253 };
const NEIGHBOUR_WITHOUT_DIAGNOSIS = { lon: 1.495747, lat: 43.6142 };
const FLOREAL = { lon: 1.495622, lat: 43.614343 };
const FLOREAL_FLAT_VIEW = '/carte#18/43.614343/1.495622/0/0';
const FLOREAL_TILTED_VIEW = '/carte#18/43.614343/1.495622/0/60';
const FLAT_TILTED_VIEW = '/carte#18/43.615629/1.502422/0/60';
const FLOREAL_ADDRESS = '14 Rue Floréal (+3 adresses)';
const BASE_MAP_UNDER_FLOREAL = [195, 165, 190] as const;
const COLOR_GAP = 12;
const D_ROOF = '#f8e992';
const ROOF_TOLERANCE = 6;

function letters(page: Page): Locator {
  return mapRegion(page).locator('span[data-rnb-id]');
}

async function regionBox(page: Page) {
  const box = await mapRegion(page).boundingBox();
  if (box === null) throw new Error('the map is not on the page');
  return box;
}

async function screenshotOfMap(page: Page): Promise<Buffer> {
  const box = await regionBox(page);
  return page.screenshot({
    clip: { x: box.x, y: box.y, width: box.width, height: box.height },
  });
}

async function countGreenPixels(page: Page): Promise<number> {
  const png = await screenshotOfMap(page);
  return page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = new OffscreenCanvas(image.width, image.height);
    const context = canvas.getContext('2d');
    context?.drawImage(image, 0, 0);
    const data = context?.getImageData(0, 0, image.width, image.height).data;
    if (data === undefined) return 0;
    let count = 0;
    for (let index = 0; index < data.length; index += 4) {
      const red = data[index] ?? 0;
      const green = data[index + 1] ?? 0;
      const blue = data[index + 2] ?? 0;
      if (green > red + 30 && green > blue + 30) count += 1;
    }
    return count;
  }, png.toString('base64'));
}

async function countOfColor(
  page: Page,
  hex: string,
  tolerance: number,
): Promise<number> {
  const box = await regionBox(page);
  return (
    await pointsOfColorIn(page, hex, tolerance, {
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height,
    })
  ).length;
}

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

async function rotateHorizontally(page: Page, distance: number): Promise<void> {
  const box = await regionBox(page);
  const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(centre.x, centre.y);
  await page.mouse.down({ button: 'right' });
  await page.mouse.move(centre.x + distance, centre.y, { steps: 10 });
  await page.mouse.up({ button: 'right' });
  await waitForMapIdle(page);
}

test('Aucune lettre du DPE ne porte, à plat, en 3D ni en 2D forcée, sur large et étroit écran', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [
    [1280, 800],
    [390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const view of [
      '/carte#13/43.614343/1.495622/0/0',
      FLOREAL_FLAT_VIEW,
      FLOREAL_TILTED_VIEW,
    ]) {
      await page.goto(view);
      await waitForMapIdle(page);
      await expect(letters(page)).toHaveCount(0);
    }
    await page.getByRole('button', { name: 'Forcer la vue 2D' }).click();
    await waitForMapIdle(page);
    await expect(letters(page)).toHaveCount(0);
  }
});

test('Le bâtiment reste dessiné et coloré par sa lettre, sans lettre', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FLOREAL_FLAT_VIEW);
  await waitForMapIdle(page);
  await expect(letters(page)).toHaveCount(0);
  expectBlend(await colorAt(page, FLOREAL_SAMPLE), [0xf1, 0xe2, 0x83]);
  expectBlend(
    await colorAt(page, NEIGHBOUR_WITHOUT_DIAGNOSIS),
    [0xfb, 0xf7, 0xef],
  );
  await page.goto(FLOREAL_TILTED_VIEW);
  await waitForMapIdle(page);
  await expect(letters(page)).toHaveCount(0);
  expect(await countOfColor(page, D_ROOF, ROOF_TOLERANCE)).toBeGreaterThan(0);
});

test('Cliquer sur le toit ou l’emprise sélectionne le bâtiment, dont la classe se lit dans le panneau', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FLOREAL_FLAT_VIEW);
  await waitForMapIdle(page);
  await clickMap(page, FLOREAL);
  const panel = page.getByRole('region', { name: 'Bâtiment sélectionné' });
  await expect(
    panel.getByRole('heading', { name: FLOREAL_ADDRESS }),
  ).toBeVisible();
  await expect(panel).toContainText('Étiquette D');
  await panel.getByRole('button', { name: 'Fermer' }).click();
  await expect(panel).toBeHidden();
  await page.goto(FLOREAL_TILTED_VIEW);
  await waitForMapIdle(page);
  const box = await regionBox(page);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(
    panel.getByRole('heading', { name: FLOREAL_ADDRESS }),
  ).toBeVisible();
});

test('Le filtre D masqué puis rendu ne fait jamais apparaître de lettre', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/carte?dpe=A,B,C,E,F,G,aucun#18/43.614343/1.495622/0/60');
  await waitForMapIdle(page);
  await expect(letters(page)).toHaveCount(0);
  expect(await countOfColor(page, D_ROOF, ROOF_TOLERANCE)).toBe(0);
  const d = page
    .getByRole('group', { name: 'Étiquette énergie' })
    .getByRole('button', { name: 'D', exact: true });
  await d.click();
  await waitForMapIdle(page);
  await expect(letters(page)).toHaveCount(0);
  expect(await countOfColor(page, D_ROOF, ROOF_TOLERANCE)).toBeGreaterThan(0);
});

test('Une emprise sans hauteur ne porte pas de lettre et reste dessinée', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FLAT_TILTED_VIEW);
  await waitForMapIdle(page);
  await expect(letters(page)).toHaveCount(0);
  expect(await countGreenPixels(page)).toBeGreaterThan(0);
});

test('Rotation, zoom et déplacement ne font jamais apparaître de lettre', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FLOREAL_TILTED_VIEW);
  await waitForMapIdle(page);
  await rotateHorizontally(page, 200);
  const bearing = new URL(page.url()).hash.split('/')[3];
  expect(bearing).not.toBe('0');
  await expect(letters(page)).toHaveCount(0);
  for (let i = 0; i < 2; i += 1) {
    await page.locator('.maplibregl-ctrl-zoom-in').click();
    await waitForMapIdle(page);
  }
  for (let i = 0; i < 2; i += 1) {
    await page.locator('.maplibregl-ctrl-zoom-out').click();
    await waitForMapIdle(page);
  }
  await expect(letters(page)).toHaveCount(0);
  const box = await regionBox(page);
  const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(centre.x, centre.y);
  await page.mouse.down();
  await page.mouse.move(centre.x + 60, centre.y + 40);
  await expect(letters(page)).toHaveCount(0);
  await page.mouse.up();
  await waitForMapIdle(page);
  await expect(letters(page)).toHaveCount(0);
});
