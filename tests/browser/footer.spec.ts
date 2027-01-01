import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';
import {
  mapColors,
  mapOverlays,
  mapPanel,
  mapRegion,
  waitForMapIdle,
} from './map.ts';

const FLOREAL_VIEW = '/carte#18/43.614343/1.495622';
const PHONE = { width: 390, height: 844 };
const PEEK_HEIGHT = 128;
const FULL_TOP_GAP = 12;

function footer(page: Page): Locator {
  return page.getByRole('contentinfo');
}

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (box === null) {
    throw new Error('the element is not on the page');
  }
  return box;
}

async function expectFooterInView(page: Page): Promise<void> {
  const viewport = page.viewportSize();
  if (viewport === null) throw new Error('no viewport');
  const scrollHeight = await page.evaluate(
    () => document.scrollingElement?.scrollHeight,
  );
  expect(scrollHeight).toBe(viewport.height);
  const box = await boxOf(footer(page));
  expect(box.y).toBeGreaterThan(0);
  expect(Math.abs(box.y + box.height - viewport.height)).toBeLessThanOrEqual(1);
  const shown = await footer(page).evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    const hit = document.elementFromPoint(x + width / 2, y + height / 2);
    return hit !== null && element.contains(hit);
  });
  expect(shown).toBe(true);
}

async function expectMapAboveFooter(page: Page): Promise<void> {
  const map = await boxOf(mapRegion(page));
  const bottom = await boxOf(footer(page));
  expect(map.y + map.height).toBeLessThanOrEqual(bottom.y + 1);
  await expect
    .poll(() => mapColors(page, mapOverlays(page)))
    .toBeGreaterThanOrEqual(24);
}

async function panelEndsAtFooter(page: Page): Promise<number> {
  const panel = await boxOf(mapPanel(page));
  const bottom = await boxOf(footer(page));
  return Math.abs(panel.y + panel.height - bottom.y);
}

test('Pied de page sous la carte', async ({ page }) => {
  await page.goto(FLOREAL_VIEW);
  await waitForMapIdle(page);
  await expectFooterInView(page);
  await expectMapAboveFooter(page);
  const box = await boxOf(footer(page));
  expect(box.x).toBe(0);
  expect(box.width).toBe(page.viewportSize()?.width);
  expect(await panelEndsAtFooter(page)).toBeLessThanOrEqual(1);
});

test.describe('Sur téléphone', () => {
  test.use({ viewport: PHONE });

  test('Pied de page sous la carte et sous la feuille', async ({ page }) => {
    await page.goto(FLOREAL_VIEW);
    await waitForMapIdle(page);
    await expectFooterInView(page);
    await expectMapAboveFooter(page);
    const sheet = mapPanel(page);
    await expect
      .poll(async () => Math.abs((await boxOf(sheet)).height - PEEK_HEIGHT))
      .toBeLessThanOrEqual(2);
    expect(await panelEndsAtFooter(page)).toBeLessThanOrEqual(1);
    const grow = page.getByRole('button', {
      name: 'Agrandir ou réduire le panneau',
    });

    await grow.click();
    await expect(sheet).toHaveAttribute('data-height', 'half');
    const above = (await boxOf(footer(page))).y;
    await expect
      .poll(async () => Math.abs((await boxOf(sheet)).height - above / 2))
      .toBeLessThanOrEqual(2);
    expect(await panelEndsAtFooter(page)).toBeLessThanOrEqual(1);
    await expectFooterInView(page);

    await grow.click();
    await expect(sheet).toHaveAttribute('data-height', 'full');
    await expect
      .poll(async () => Math.abs((await boxOf(sheet)).y - FULL_TOP_GAP))
      .toBeLessThanOrEqual(2);
    expect(await panelEndsAtFooter(page)).toBeLessThanOrEqual(1);
    await expectFooterInView(page);
  });
});
