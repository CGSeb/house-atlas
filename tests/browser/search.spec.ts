import type { Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';
import { waitForMapIdle } from './map.ts';

async function chooseFloreal(page: Page): Promise<void> {
  await page
    .getByRole('searchbox', { name: 'Rechercher une adresse' })
    .fill('14 rue floreal');
  await page
    .getByRole('list', { name: 'Adresses proposées' })
    .getByRole('button', { name: '14 Rue Floréal, 31130 Balma' })
    .click();
  await waitForMapIdle(page);
  await expect(
    page.getByRole('region', { name: 'Bâtiment sélectionné' }),
  ).toContainText('14 Rue Floréal (+3 adresses)');
}

test('Recherche sur la carte', async ({ page }) => {
  await page.goto('/carte#13/43.5265/1.458');
  await waitForMapIdle(page);
  await chooseFloreal(page);
  await expect(page).toHaveURL(
    /^[^?]*\/carte#18\/43\.614\d*\/1\.495\d*\/0\/50$/,
  );
});

test('Recherche depuis un quartier sélectionné', async ({ page }) => {
  await page.goto('/carte?quartier=314110000#13/43.5265/1.458/0/35');
  await waitForMapIdle(page);
  await expect(
    page.getByRole('region', { name: 'Quartier sélectionné' }),
  ).toBeVisible();
  await chooseFloreal(page);
  await expect(page).toHaveURL(
    /^[^?]*\/carte#18\/43\.614\d*\/1\.495\d*\/0\/50$/,
  );
});
