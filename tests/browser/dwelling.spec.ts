import { distinctColors } from '@house-atlas/verify/browser-actions.ts';
import { expect, test } from './fixtures.ts';

const FLOREAL_SHEET = '/habitations/31044_0329_00018';
const SITUATION_IDLE_TIMEOUT_MS = 30_000;

test('Petite carte dessinée', async ({ page }) => {
  await page.goto(FLOREAL_SHEET);
  const situation = page.getByRole('figure', { name: /^Petite carte/ });
  await expect(situation).toHaveAttribute('aria-busy', 'false', {
    timeout: SITUATION_IDLE_TIMEOUT_MS,
  });
  await expect
    .poll(async () => distinctColors(page, await situation.screenshot()))
    .toBeGreaterThanOrEqual(24);
});
