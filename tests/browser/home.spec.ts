import { expect, test } from './fixtures.ts';
import { pixelsOfColorIn } from './map.ts';

const OFFLINE_PLAN_OVER_BALMA = '#c3a5be';

test("Plan sous le territoire pilote de l'accueil", async ({ page }) => {
  await page.goto('/');
  const territoryMap = page
    .getByRole('img', { name: 'Contour des quartiers du territoire pilote' })
    .locator('..');
  await expect
    .poll(async () =>
      pixelsOfColorIn(
        page,
        await territoryMap.screenshot(),
        OFFLINE_PLAN_OVER_BALMA,
      ),
    )
    .toBeGreaterThan(5000);
});
