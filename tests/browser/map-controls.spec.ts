import { expect, test } from './fixtures.ts';
import { mapRegion, waitForMapIdle } from './map.ts';

test('Les commandes 2D et prix reprennent les arrondis de la boussole', async ({
  page,
}) => {
  await page.goto('/carte#12/43.61/1.5');
  await waitForMapIdle(page);
  const map = mapRegion(page);
  const navigation = map.locator('.maplibregl-ctrl-compass').locator('..');
  const button = map.getByRole('button', { name: 'Forcer la vue 2D' });
  const price = map.getByText('Prix au m²', { exact: true });
  const radius = await navigation.evaluate(
    (el) => getComputedStyle(el).borderRadius,
  );
  for (const row of [button, price]) {
    await expect(row).toHaveCSS('padding', '8px 12px');
    expect(await row.evaluate((el) => el.getBoundingClientRect().right)).toBe(
      await navigation.evaluate((el) => el.getBoundingClientRect().right),
    );
  }
  await expect(button).toHaveCSS('border-top-left-radius', radius);
  await expect(price).toHaveCSS('border-bottom-right-radius', radius);
  await button.click();
  await expect(button).toHaveCSS('border-top-right-radius', radius);
  await page.getByRole('button', { name: 'Les maisons' }).click();
  await expect(price).toBeHidden();
  await expect(button).toHaveCSS('border-bottom-left-radius', radius);
});

test('Les coups de molette successifs terminent la bascule à 60°', async ({
  page,
}) => {
  await page.goto('/carte#15.5/43.61/1.5');
  await waitForMapIdle(page);
  await mapRegion(page).locator('canvas').hover();
  await page.mouse.wheel(0, -1100);
  await page.waitForURL(/#16\./);
  await page.mouse.wheel(0, -1100);
  await expect(page).toHaveURL(/#17\.\d+\/[^/]+\/[^/]+\/0\/60$/);
});
