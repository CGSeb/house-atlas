import { expect, test } from './fixtures.ts';
import { clickMap, waitForMapIdle } from './map.ts';

test('Clic sur un quartier', async ({ page }) => {
  await page.goto('/carte#13/43.5265/1.458');
  await waitForMapIdle(page);
  await clickMap(page, { lon: 1.458066, lat: 43.526542 });
  await expect(
    page.getByRole('heading', { name: 'Pechbusque', exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL('/carte?quartier=314110000#13/43.5265/1.458');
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
