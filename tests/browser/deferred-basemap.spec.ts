import type { Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';

const WORKER_SUFFIX = '/maplibre/maplibre-gl-worker.mjs';

function trackWorkers(page: Page): string[] {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith(WORKER_SUFFIX)) {
      requests.push(request.url());
    }
  });
  return requests;
}

async function theBasemapLoadsOnApproach(
  page: Page,
  url: string,
  outlineName: string,
): Promise<void> {
  await page.setViewportSize({ width: 390, height: 400 });
  const workerRequests = trackWorkers(page);
  await page.goto(url);
  const outline = page.getByRole('img', { name: outlineName });
  await expect(outline).toBeVisible();
  const box = await outline.boundingBox();
  expect(box === null || box.y >= 400).toBe(true);
  expect(workerRequests).toHaveLength(0);

  await outline.scrollIntoViewIfNeeded();
  await expect.poll(() => workerRequests.length).toBe(1);

  await page.evaluate(() => window.scrollTo(0, 0));
  await outline.scrollIntoViewIfNeeded();
  await expect.poll(() => workerRequests.length).toBe(1);
}

test('Le fond de la petite carte de commune se charge à l’approche, une seule fois', async ({
  page,
}) => {
  await theBasemapLoadsOnApproach(
    page,
    '/communes/31044',
    'Contour de la commune Balma',
  );
});

test('Le fond de la petite carte de quartier se charge à l’approche, une seule fois', async ({
  page,
}) => {
  await theBasemapLoadsOnApproach(
    page,
    '/quartiers/310440104',
    'Contour du quartier Le Château',
  );
});
