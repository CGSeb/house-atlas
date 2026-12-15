import { type Locator, type Page, expect } from '@playwright/test';
import { distinctColors } from '@house-atlas/verify/browser-actions.ts';
import { pagePoint, parseMapView } from '@house-atlas/verify/map-view.ts';

const MAP_IDLE_TIMEOUT_MS = 30_000;

export interface Place {
  lon: number;
  lat: number;
}

function mapRegion(page: Page): Locator {
  return page.getByRole('region', { name: 'Carte de France' });
}

export async function waitForMapIdle(page: Page): Promise<void> {
  await expect(mapRegion(page)).toHaveAttribute('aria-busy', 'false', {
    timeout: MAP_IDLE_TIMEOUT_MS,
  });
}

export async function clickMap(page: Page, place: Place): Promise<void> {
  const box = await mapRegion(page).boundingBox();
  if (box === null) {
    throw new Error('the map is not on the page');
  }
  const point = pagePoint(parseMapView(page.url()), box, place);
  await page.mouse.click(point.x, point.y);
}

export async function mapColors(page: Page, mask: Locator[]): Promise<number> {
  const png = await mapRegion(page).screenshot({ mask });
  return distinctColors(page, png);
}
