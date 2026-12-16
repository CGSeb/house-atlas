import { distinctColors } from '@house-atlas/verify/browser-actions.ts';
import type { Page } from '@playwright/test';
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

test.describe('Sommaire de la fiche', () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test.beforeEach(async ({ page }) => {
    await page.goto(FLOREAL_SHEET);
    await expect(
      page.getByRole('heading', { name: 'Références' }),
    ).toBeVisible();
    await expect(page.getByText(/^Chargement/)).toHaveCount(0);
  });

  const referencesEntry = (page: Page) =>
    page
      .getByRole('navigation', { name: 'Sommaire de la fiche' })
      .getByRole('link', { name: 'Références' });

  test('Références choisi dans le sommaire', async ({ page }) => {
    await referencesEntry(page).click();

    await expect(page.locator('#references')).toBeInViewport();
    await expect(referencesEntry(page)).toHaveAttribute('aria-current', 'true');
  });

  test('Références au bas de la page', async ({ page }) => {
    await page.mouse.move(640, 450);
    await page.mouse.wheel(0, 20_000);

    await expect
      .poll(() =>
        page.evaluate(
          () =>
            window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 2,
        ),
      )
      .toBe(true);
    await expect(referencesEntry(page)).toHaveAttribute('aria-current', 'true');
  });
});
