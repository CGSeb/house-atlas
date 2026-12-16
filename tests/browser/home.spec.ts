import { expect, test } from './fixtures.ts';
import { pixelsOfColorIn } from './map.ts';

const OFFLINE_PLAN_OVER_BALMA = '#c3a5be';

const ACCENT = '#1f4fd1';

test("Plan sous le territoire pilote de l'accueil", async ({ page }) => {
  await page.goto('/');
  const territoryBlock = page.getByRole('region', {
    name: 'Explorer le territoire pilote',
  });
  const territoryMap = territoryBlock.getByRole('img', {
    name: 'Plan du territoire pilote',
  });
  await expect
    .poll(async () =>
      pixelsOfColorIn(
        page,
        await territoryMap.screenshot(),
        OFFLINE_PLAN_OVER_BALMA,
      ),
    )
    .toBeGreaterThan(5000);
  await expect(territoryBlock.locator('svg path')).toHaveCount(0);
  expect(
    await pixelsOfColorIn(page, await territoryMap.screenshot(), ACCENT),
  ).toBe(0);
});
