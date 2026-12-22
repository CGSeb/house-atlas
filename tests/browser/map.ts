import { type Locator, type Page, expect } from '@playwright/test';
import { distinctColors } from '@house-atlas/verify/browser-actions.ts';
import { pagePoint, parseMapView } from '@house-atlas/verify/map-view.ts';

const MAP_IDLE_TIMEOUT_MS = 30_000;
const STRIP_MARGIN_PX = 8;

export interface Place {
  lon: number;
  lat: number;
}

export function mapRegion(page: Page): Locator {
  return page.getByRole('region', { name: 'Carte de France' });
}

export async function flattenLinkedMap(page: Page): Promise<void> {
  const button = mapRegion(page).getByRole('button', {
    name: 'Forcer la vue 2D',
  });
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  const pitch = new URL(page.url()).hash.split('/')[4];
  if (pitch !== undefined && Number(pitch) > 0) {
    await button.click();
    await waitForMapIdle(page);
  }
}

export function mapPanel(page: Page): Locator {
  return page.getByRole('complementary', { name: 'Panneau de la carte' });
}

export function mapOverlays(page: Page): Locator[] {
  return [
    page.getByRole('button', { name: 'Filtres' }).locator('..'),
    page.getByRole('button', { name: 'Les maisons' }).locator('..'),
    page.getByRole('banner'),
    page.locator('.maplibregl-ctrl-group'),
    page.locator('.maplibregl-ctrl-attrib'),
  ];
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

export async function pixelsOfColor(page: Page, hex: string): Promise<number> {
  const png = await mapRegion(page).screenshot({ mask: mapOverlays(page) });
  return pixelsOfColorIn(page, png, hex);
}

export async function pixelsOfColorIn(
  page: Page,
  png: Buffer,
  hex: string,
  tolerance = 8,
): Promise<number> {
  return page.evaluate(
    async ([base64, color, maxGap]) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = new OffscreenCanvas(image.width, image.height);
      const context = canvas.getContext('2d');
      context?.drawImage(image, 0, 0);
      const pixels =
        context?.getImageData(0, 0, image.width, image.height).data ??
        new Uint8ClampedArray();
      const target = [1, 3, 5].map((start) =>
        Number.parseInt(color.slice(start, start + 2), 16),
      );
      let count = 0;
      for (let index = 0; index < pixels.length; index += 4) {
        const near = target.every(
          (value, channel) =>
            Math.abs((pixels[index + channel] ?? 0) - value) <= maxGap,
        );
        if (near) count += 1;
      }
      return count;
    },
    [png.toString('base64'), hex, tolerance] as const,
  );
}

export async function colorsAbove(page: Page, bottom: number): Promise<number> {
  const box = await mapRegion(page).boundingBox();
  if (box === null) {
    throw new Error('the map is not on the page');
  }
  const png = await page.screenshot({
    clip: { x: box.x, y: box.y, width: box.width, height: bottom - box.y },
    mask: mapOverlays(page),
  });
  return distinctColors(page, png);
}

export async function openVisibleBuildings(page: Page): Promise<Locator> {
  const link = page.getByRole('link', {
    name: 'Parcourir les bâtiments visibles au clavier',
  });
  await link.focus();
  await page.keyboard.press('Enter');
  const list = page.getByRole('navigation', { name: 'Bâtiments visibles' });
  await expect(list).toBeVisible();
  return list;
}

export async function pixelsOfColorAlong(
  page: Page,
  hex: string,
  [west, east]: [Place, Place],
): Promise<number> {
  const box = await mapRegion(page).boundingBox();
  if (box === null) {
    throw new Error('the map is not on the page');
  }
  const view = parseMapView(page.url());
  const start = pagePoint(view, box, west);
  const end = pagePoint(view, box, east);
  const png = await page.screenshot({
    clip: {
      x: start.x,
      y: Math.min(start.y, end.y) - STRIP_MARGIN_PX,
      width: end.x - start.x,
      height: Math.abs(end.y - start.y) + 2 * STRIP_MARGIN_PX,
    },
    mask: mapOverlays(page),
  });
  return pixelsOfColorIn(page, png, hex);
}

export async function pixelsOfColorAround(
  page: Page,
  hex: string,
  place: Place,
  radius: number,
): Promise<number> {
  const box = await mapRegion(page).boundingBox();
  if (box === null) {
    throw new Error('the map is not on the page');
  }
  const point = pagePoint(parseMapView(page.url()), box, place);
  const png = await page.screenshot({
    clip: {
      x: point.x - radius,
      y: point.y - radius,
      width: 2 * radius,
      height: 2 * radius,
    },
  });
  return pixelsOfColorIn(page, png, hex);
}

export async function pointsOfColorIn(
  page: Page,
  hex: string,
  tolerance: number,
  box: { x: number; y: number; width: number; height: number },
): Promise<{ x: number; y: number }[]> {
  const png = await page.screenshot({ clip: box, mask: mapOverlays(page) });
  return page.evaluate(
    async ([base64, color, maxGap, left, top]) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = new OffscreenCanvas(image.width, image.height);
      const context = canvas.getContext('2d');
      context?.drawImage(image, 0, 0);
      const pixels =
        context?.getImageData(0, 0, image.width, image.height).data ??
        new Uint8ClampedArray();
      const target = [1, 3, 5].map((start) =>
        Number.parseInt(color.slice(start, start + 2), 16),
      );
      const points: { x: number; y: number }[] = [];
      for (let row = 0; row < image.height; row += 1) {
        for (let column = 0; column < image.width; column += 1) {
          const index = (row * image.width + column) * 4;
          const near = target.every(
            (value, channel) =>
              Math.abs((pixels[index + channel] ?? 0) - value) <= maxGap,
          );
          if (near) points.push({ x: left + column, y: top + row });
        }
      }
      return points;
    },
    [png.toString('base64'), hex, tolerance, box.x, box.y] as const,
  );
}

export async function colorAt(
  page: Page,
  place: Place,
): Promise<readonly [number, number, number]> {
  const box = await mapRegion(page).boundingBox();
  if (box === null) {
    throw new Error('the map is not on the page');
  }
  const point = pagePoint(parseMapView(page.url()), box, place);
  const png = await page.screenshot({
    clip: {
      x: Math.floor(point.x),
      y: Math.floor(point.y),
      width: 1,
      height: 1,
    },
  });
  return page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = new OffscreenCanvas(image.width, image.height);
    const context = canvas.getContext('2d');
    context?.drawImage(image, 0, 0);
    const [red = 0, green = 0, blue = 0] =
      context?.getImageData(0, 0, 1, 1).data ?? [];
    return [red, green, blue] as const;
  }, png.toString('base64'));
}
