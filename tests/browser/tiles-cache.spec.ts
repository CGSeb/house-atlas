import type { Page, Response } from '@playwright/test';
import { expect, test } from './fixtures.ts';
import { waitForMapIdle } from './map.ts';

const VIEW = '/carte#14/43.6045/1.444';
const TILES =
  /\/tiles\/(building_map|iris_map|iris_label_map|commune_map|commune_label_map)\/\d+\/\d+\/\d+$/;
const CACHE_CONTROL = 'private, max-age=0, must-revalidate';

function theTileResponses(page: Page): Response[] {
  const responses: Response[] = [];
  page.on('response', (response) => {
    if (TILES.test(new URL(response.url()).pathname)) {
      responses.push(response);
    }
  });
  return responses;
}

async function theMapTiles(page: Page): Promise<Response[]> {
  const responses = theTileResponses(page);
  await page.goto(VIEW);
  await waitForMapIdle(page);
  await expect
    .poll(
      () => responses.filter((response) => response.status() === 200).length,
    )
    .toBeGreaterThan(0);
  return responses.filter((response) => response.status() === 200);
}

async function theFirstTile(page: Page): Promise<Response> {
  const [tile] = await theMapTiles(page);
  if (tile === undefined) throw new Error('the map drew no tile');
  return tile;
}

test('Les tuiles que la carte reçoit sont gardées avec une revalidation obligatoire', async ({
  page,
}) => {
  const tiles = await theMapTiles(page);

  for (const tile of tiles) {
    expect(tile.headers()['cache-control']).toBe(CACHE_CONTROL);
    expect(tile.headers()['etag']).toMatch(/^"[0-9a-f]{32}"$/);
    expect(tile.headers()['vary']).toContain('Accept-Encoding');
  }
});

test('Une tuile rejouée avec son validateur revient sans corps', async ({
  page,
}) => {
  const tile = await theFirstTile(page);
  const validator = tile.headers()['etag'] ?? '';

  const replay = await page.evaluate(
    async ({ url, validator }: { url: string; validator: string }) => {
      const response = await fetch(url, {
        headers: { 'if-none-match': validator },
      });
      const body = await response.arrayBuffer();
      return { status: response.status, size: body.byteLength };
    },
    { url: tile.url(), validator },
  );

  expect(replay.status).toBe(304);
  expect(replay.size).toBe(0);
});

test('Les tuiles que le navigateur accepte en gzip atteignent la carte compressées', async ({
  page,
}) => {
  const tiles = await theMapTiles(page);
  const compressed = tiles.filter(
    (tile) => tile.headers()['content-encoding'] === 'gzip',
  );

  expect(compressed.length).toBeGreaterThan(0);
  for (const tile of compressed) {
    expect(tile.headers()['content-type']).toBe('application/x-protobuf');
    expect((await tile.body()).byteLength).toBeGreaterThan(0);
  }
});
