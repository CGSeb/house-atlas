import { expect, test } from './fixtures.ts';
import {
  clickMap,
  mapPanel,
  mapRegion,
  pixelsOfColor,
  pixelsOfColorIn,
  flattenLinkedMap,
  waitForMapIdle,
} from './map.ts';

const PECHBUSQUE_VIEW = '/carte#13/43.5265/1.458';
const PECHBUSQUE_AWAY_FROM_ITS_LABEL = { lon: 1.458, lat: 43.5225 };
const NEIGHBOURHOOD_OUTLINE = '#1c2b30';
const GROUND_GREEN = '#bcd3a6';
const OFFLINE_PLAN_OVER_BALMA = '#c3a5be';

test('Contour au sol des quartiers, à plat comme en vue inclinée', async ({
  page,
}) => {
  await page.goto('/carte#13/43.5225/1.458/0/50');
  await waitForMapIdle(page);
  const map = mapRegion(page);
  await expect(map.getByRole('button', { name: /Pechbusque/ })).toHaveCount(1);
  const tiltedInk = await pixelsOfColor(page, NEIGHBOURHOOD_OUTLINE);
  expect(tiltedInk).toBeGreaterThan(100);
  expect(await pixelsOfColor(page, GROUND_GREEN)).toBeLessThan(50);
  const box = await map.boundingBox();
  if (!box) throw new Error('missing map');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(/quartier=314110000#/);
  await expect
    .poll(() => pixelsOfColor(page, NEIGHBOURHOOD_OUTLINE))
    .toBeGreaterThan(tiltedInk + 500);
  await page.goto('/carte#13/43.5225/1.458');
  await waitForMapIdle(page);
  expect(await pixelsOfColor(page, NEIGHBOURHOOD_OUTLINE)).toBeGreaterThan(100);
  await page.goto('/carte?quartier=314110000#13/43.5265/1.458');
  await waitForMapIdle(page);
  await expect(
    page.getByRole('region', { name: 'Quartier sélectionné' }),
  ).toBeVisible();
  const selectedInk = await pixelsOfColor(page, NEIGHBOURHOOD_OUTLINE);
  expect(selectedInk).toBeGreaterThan(100);
  await page.goto('/carte?quartier=314110000#14/43.5265/1.458');
  await waitForMapIdle(page);
  await expect(
    page.getByRole('region', { name: 'Quartier sélectionné' }),
  ).toBeVisible();
  expect(await pixelsOfColor(page, NEIGHBOURHOOD_OUTLINE)).toBeLessThan(
    selectedInk / 2,
  );
});

test('Étiquettes des quartiers entre les zooms 10 et 14', async ({ page }) => {
  const checkbox = page.getByRole('checkbox', { name: 'Prix au m²' });
  for (const zoom of [9, 10, 13, 14]) {
    await page.goto(`/carte#${zoom}/43.5265/1.458/0/50`);
    await waitForMapIdle(page);
    const ink = await pixelsOfColor(page, NEIGHBOURHOOD_OUTLINE);
    const label = mapRegion(page).getByRole('button', { name: /Pechbusque/ });
    if (zoom === 9 || zoom === 14) {
      await expect(label).toHaveCount(0);
      await expect(checkbox).toHaveCount(0);
    } else {
      expect(ink).toBeGreaterThan(100);
      await expect(label).toBeVisible();
      await expect(checkbox).toBeVisible();
      await label.click();
      await expect(page).toHaveURL(/quartier=314110000#/);
    }
  }
  await page.goto('/carte#12/48.85/2.35/0/50');
  await waitForMapIdle(page);
  await expect(checkbox).toBeVisible();
});

test('Le quartier choisi garde son nom quand les textes se recouvrent', async ({
  page,
}) => {
  const view = '#10/43.61/1.5/0/50';
  const map = mapRegion(page);
  const centreAncien = map.getByRole('button', { name: /Centre Ancien/ });
  await page.goto(`/carte${view}`);
  await waitForMapIdle(page);
  await expect(
    map.getByRole('button', { name: 'Centre', exact: true }),
  ).toBeVisible();
  await expect(centreAncien).toHaveCount(0);
  await page.goto(`/carte?quartier=310440103${view}`);
  await waitForMapIdle(page);
  await expect(centreAncien).toBeVisible();
  await expect(
    map.getByRole('button', { name: 'Centre', exact: true }),
  ).toHaveCount(0);
});

test('Clic sur un quartier', async ({ page }) => {
  await page.goto(PECHBUSQUE_VIEW);
  await waitForMapIdle(page);
  const ink = await pixelsOfColor(page, NEIGHBOURHOOD_OUTLINE);
  await clickMap(page, PECHBUSQUE_AWAY_FROM_ITS_LABEL);
  await expect
    .poll(() => pixelsOfColor(page, NEIGHBOURHOOD_OUTLINE))
    .toBeGreaterThan(ink + 500);
  await expect(
    page.getByRole('heading', { name: 'Pechbusque', exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL('/carte?quartier=314110000#13/43.5265/1.458');
});

test("Le choix d'un quartier tient au changement d'échelle, puis le panneau revient", async ({
  page,
}) => {
  await page.goto(PECHBUSQUE_VIEW);
  await waitForMapIdle(page);
  await clickMap(page, PECHBUSQUE_AWAY_FROM_ITS_LABEL);
  await expect(
    page.getByRole('heading', { name: 'Pechbusque', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Les maisons' }).click();
  await waitForMapIdle(page);
  await expect(
    page.getByRole('region', { name: 'Quartier sélectionné' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Les quartiers' }).click();
  await waitForMapIdle(page);
  await expect(
    page.getByRole('region', { name: 'Quartier sélectionné' }),
  ).toBeVisible();
  await page
    .getByRole('region', { name: 'Quartier sélectionné' })
    .getByRole('button', { name: 'Fermer' })
    .click();
  await expect(mapPanel(page)).toContainText(
    'Choisissez un quartier ou une commune sur la carte.',
  );
});

test('Lien direct', async ({ page }) => {
  await page.goto('/carte?quartier=310440103#13/43.6123/1.4948');
  await waitForMapIdle(page);
  await expect(page).toHaveURL('/carte?quartier=310440103#13/43.6123/1.4948');
  const panel = page.getByRole('region', { name: 'Quartier sélectionné' });
  await expect(
    panel.getByRole('heading', { name: 'Centre Ancien', exact: true }),
  ).toBeVisible();
  await panel.getByRole('button', { name: 'Fermer' }).click();
  await expect(page).toHaveURL('/carte#13/43.6123/1.4948');
});

test('Fiche du quartier', async ({ page }) => {
  await page.goto('/carte?quartier=310440102');
  await waitForMapIdle(page);
  const panel = page.getByRole('region', { name: 'Quartier sélectionné' });
  await panel
    .getByRole('link', { name: 'Ouvrir la fiche du quartier' })
    .click();
  await expect(page).toHaveURL('/quartiers/310440102');
  await expect(
    page.getByRole('heading', { level: 1, name: 'La Plaine' }),
  ).toBeVisible();
  await expect(
    page.getByText('Quartier de Balma · IRIS 310440102'),
  ).toBeVisible();
  await page.getByRole('button', { name: /^2022 :/ }).focus();
  await expect(page.getByRole('tooltip')).toContainText(
    /Maisons : 4\s520 €\/m², 9 ventes/,
  );
});

test('Voir sur la carte depuis la fiche du quartier', async ({ page }) => {
  await page.goto('/quartiers/310440102');
  await page.getByRole('link', { name: 'Voir sur la carte' }).click();
  await waitForMapIdle(page);
  await flattenLinkedMap(page);
  await expect(page).toHaveURL(
    /\/carte\?quartier=310440102#1[0-3](\.\d+)?\/43\.6\d*\/1\.\d+$/,
  );
  const panel = page.getByRole('region', { name: 'Quartier sélectionné' });
  await expect(
    panel.getByRole('heading', { name: 'La Plaine', exact: true }),
  ).toBeVisible();
  expect(await pixelsOfColor(page, NEIGHBOURHOOD_OUTLINE)).toBeGreaterThan(0);
});

test('Contour du quartier sélectionné', async ({ page }) => {
  await page.goto(PECHBUSQUE_VIEW);
  await waitForMapIdle(page);
  const before = await pixelsOfColor(page, NEIGHBOURHOOD_OUTLINE);
  expect(before).toBeGreaterThan(0);
  await clickMap(page, PECHBUSQUE_AWAY_FROM_ITS_LABEL);
  const panel = page.getByRole('region', { name: 'Quartier sélectionné' });
  await expect(
    panel.getByRole('heading', { name: 'Pechbusque', exact: true }),
  ).toBeVisible();
  await expect
    .poll(() => pixelsOfColor(page, NEIGHBOURHOOD_OUTLINE))
    .toBeGreaterThan(before + 500);
  await clickMap(page, { lon: 1.485, lat: 43.5265 });
  await expect(panel).toBeHidden();
  await expect(page).toHaveURL(PECHBUSQUE_VIEW);
});

test('Petite carte de la fiche quartier sur le plan', async ({ page }) => {
  await page.goto('/quartiers/310440102');
  const smallMap = page
    .getByRole('img', { name: 'Contour du quartier La Plaine' })
    .locator('..');
  await expect
    .poll(async () =>
      pixelsOfColorIn(
        page,
        await smallMap.screenshot(),
        OFFLINE_PLAN_OVER_BALMA,
      ),
    )
    .toBeGreaterThan(5000);
});

test('Case « Prix au m² » : choix, sélection par le prix, aller-retour et rechargement', async ({
  page,
}) => {
  const checkbox = page.getByRole('checkbox', { name: 'Prix au m²' });
  await page.goto(PECHBUSQUE_VIEW);
  await waitForMapIdle(page);
  const label = mapRegion(page).getByRole('button', { name: /Pechbusque/ });
  await expect(label).toHaveText('Pechbusque');
  await expect(
    page.getByText('Cliquez sur un quartier pour le découvrir.'),
  ).toBeVisible();
  await checkbox.click();
  await expect(label).toContainText(/€/);
  await expect(
    page.getByText('Prix médian des maisons au m², si disponible.'),
  ).toBeVisible();
  await expect(page).toHaveURL(PECHBUSQUE_VIEW);
  await label.click();
  await expect(page).toHaveURL(/quartier=314110000#/);
  await page.getByRole('button', { name: 'Les maisons' }).click();
  await waitForMapIdle(page);
  await expect(checkbox).toHaveCount(0);
  await page.getByRole('button', { name: 'Les quartiers' }).click();
  await waitForMapIdle(page);
  await expect(checkbox).toBeChecked();
  await expect(label).toContainText(/€/);
  await page.reload();
  await waitForMapIdle(page);
  await expect(label).toHaveText('Pechbusque');
  await expect(checkbox).toBeVisible();
  await expect(checkbox).not.toBeChecked();
});

test('Espace depuis « Forcer la vue 2D » active la case « Prix au m² »', async ({
  page,
}) => {
  await page.goto(PECHBUSQUE_VIEW);
  await waitForMapIdle(page);
  await page.getByRole('button', { name: 'Forcer la vue 2D' }).focus();
  await page.keyboard.press('Tab');
  const checkbox = page.getByRole('checkbox', { name: 'Prix au m²' });
  await expect(checkbox).toBeFocused();
  await page.keyboard.press('Space');
  await expect(checkbox).toBeChecked();
  await page.keyboard.press('Space');
  await expect(checkbox).not.toBeChecked();
});

test.describe('Case « Prix au m² » sur téléphone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('Lisible et accessible quand la feuille est réduite', async ({
    page,
  }) => {
    await page.goto(PECHBUSQUE_VIEW);
    await waitForMapIdle(page);
    const checkbox = page.getByRole('checkbox', { name: 'Prix au m²' });
    await expect(checkbox).toBeVisible();
    await checkbox.tap();
    await expect(checkbox).toBeChecked();
    await expect(
      mapRegion(page).getByRole('button', { name: /Pechbusque/ }),
    ).toContainText(/€/);
    await page
      .getByRole('button', { name: 'Agrandir ou réduire le panneau' })
      .tap();
    await expect(checkbox).toBeVisible();
    await page
      .getByRole('button', { name: 'Agrandir ou réduire le panneau' })
      .tap();
    await expect(checkbox).toBeChecked();
  });
});
