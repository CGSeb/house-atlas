import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';
import { clickMap, mapRegion, waitForMapIdle } from './map.ts';

const FLOREAL = '1K3ZEF251TEQ';
const SMALL_ROOF = '8DYQZQ2CAMVA';
const FLAT_TILTED_VIEW = '/carte#18/43.615629/1.502422/0/60';
const FLOREAL_VIEW = '/carte#18/43.614343/1.495622/0/0';
const FLOREAL_ADDRESS = '14 Rue Floréal (+3 adresses)';

function letters(page: Page): Locator {
  return mapRegion(page).locator('span[data-rnb-id]');
}

function letterOf(page: Page, rnbId: string): Locator {
  return mapRegion(page).locator(`span[data-rnb-id="${rnbId}"]`);
}

async function rotateHorizontally(page: Page, distance: number): Promise<void> {
  const box = await mapRegion(page).boundingBox();
  if (box === null) throw new Error('the map is not on the page');
  const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(centre.x, centre.y);
  await page.mouse.down({ button: 'right' });
  await page.mouse.move(centre.x + distance, centre.y, { steps: 10 });
  await page.mouse.up({ button: 'right' });
  await waitForMapIdle(page);
}

async function canvasPoint(page: Page): Promise<{ x: number; y: number }> {
  const box = await mapRegion(page).boundingBox();
  if (box === null) throw new Error('the map is not on the page');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test('Sous le zoom 14, aucune lettre du DPE ne porte', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/carte#13/43.614343/1.495622/0/0');
  await waitForMapIdle(page);
  await expect(letters(page)).toHaveCount(0);
});

test('À plat, à partir du zoom 14, la lettre du DPE porte sur le bâtiment', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FLOREAL_VIEW);
  await waitForMapIdle(page);
  await expect(letterOf(page, FLOREAL)).toBeVisible();
  await expect(letterOf(page, FLOREAL)).toHaveText('D');
  await expect(letters(page).first()).toBeVisible();
});

test('Un toit trop petit pour la lettre n’en porte pas, zoomé il la porte', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/carte#14/43.612702/1.493368/0/0');
  await waitForMapIdle(page);
  await expect(letterOf(page, SMALL_ROOF)).toHaveCount(0);
  for (let i = 0; i < 4; i += 1) {
    await page.locator('.maplibregl-ctrl-zoom-in').click();
  }
  await waitForMapIdle(page);
  await expect(letterOf(page, SMALL_ROOF)).toBeVisible();
  await expect(letterOf(page, SMALL_ROOF)).toHaveText('D');
});

test('Cliquer sur la lettre sélectionne le même bâtiment que son toit', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FLOREAL_VIEW);
  await waitForMapIdle(page);
  const panel = page.getByRole('region', { name: 'Bâtiment sélectionné' });
  const letter = await letterOf(page, FLOREAL).boundingBox();
  if (letter === null) throw new Error('the letter is not on the page');
  await page.mouse.click(
    letter.x + letter.width / 2,
    letter.y + letter.height / 2,
  );
  await expect(
    panel.getByRole('heading', { name: FLOREAL_ADDRESS }),
  ).toBeVisible();
  await panel.getByRole('button', { name: 'Fermer' }).click();
  await expect(panel).toBeHidden();
  await clickMap(page, { lon: 1.495622, lat: 43.614343 });
  await expect(
    panel.getByRole('heading', { name: FLOREAL_ADDRESS }),
  ).toBeVisible();
});

test('Le filtre DPE masque puis rend la lettre du bâtiment', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/carte?dpe=A,B,C,E,F,G,aucun#18/43.614343/1.495622/0/0');
  await waitForMapIdle(page);
  await expect(letterOf(page, FLOREAL)).toHaveCount(0);
  const d = page
    .getByRole('group', { name: 'Étiquette énergie' })
    .getByRole('button', { name: 'D', exact: true });
  await d.click();
  await expect(d).toHaveAttribute('aria-pressed', 'true');
  await expect(letterOf(page, FLOREAL)).toBeVisible();
});

test('En vue inclinée, un bâtiment sans hauteur exploitable porte sa lettre à plat', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FLAT_TILTED_VIEW);
  await waitForMapIdle(page);
  await expect(letterOf(page, 'QGFRJZV975RV')).toBeVisible();
  await expect(letterOf(page, 'QGFRJZV975RV')).toHaveText('A');
});

test('Rotation, zoom puis écran étroit gardent la lettre du bâtiment', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/carte#18/43.614343/1.495622/0/60');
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
  await expect(letterOf(page, FLOREAL)).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await waitForMapIdle(page);
  await expect(letterOf(page, FLOREAL)).toBeVisible();
});

test('Pendant un déplacement, les lettres se cachent puis reviennent', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FLOREAL_VIEW);
  await waitForMapIdle(page);
  const start = await canvasPoint(page);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 60, start.y + 40);
  await expect(letterOf(page, FLOREAL)).toBeHidden();
  await page.mouse.up();
  await waitForMapIdle(page);
  await expect(letterOf(page, FLOREAL)).toBeVisible();
});

test('La vue 2D forcée garde la lettre sur l’emprise', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/carte#18/43.614343/1.495622/0/60');
  await waitForMapIdle(page);
  await expect(letterOf(page, FLOREAL)).toBeVisible();
  await page.getByRole('button', { name: 'Forcer la vue 2D' }).click();
  await waitForMapIdle(page);
  await expect(letterOf(page, FLOREAL)).toBeVisible();
  await expect(letterOf(page, FLOREAL)).toHaveText('D');
});

test('Le passage en 3D au zoom 16 porte la lettre sur le toit', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/carte#15/43.614343/1.495622');
  await waitForMapIdle(page);
  await page.locator('.maplibregl-ctrl-zoom-in').click();
  await waitForMapIdle(page);
  const parts = new URL(page.url()).hash.slice(1).split('/');
  expect(parts[0]).toBe('16');
  expect(parts[4]).toBe('60');
  await expect(letters(page).first()).toBeVisible();
});

test('En 3D, la lettre du toit porte sur le bâtiment et le clic le sélectionne', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/carte#18/43.614343/1.495622/0/60');
  await waitForMapIdle(page);
  const letter = await letterOf(page, FLOREAL).boundingBox();
  if (letter === null) throw new Error('the letter is not on the page');
  await page.mouse.click(
    letter.x + letter.width / 2,
    letter.y + letter.height / 2,
  );
  const panel = page.getByRole('region', { name: 'Bâtiment sélectionné' });
  await expect(
    panel.getByRole('heading', { name: FLOREAL_ADDRESS }),
  ).toBeVisible();
});
