import type { Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';
import { waitForMapIdle } from './map.ts';

test.use({ hasTouch: true });

const WORKER_SUFFIX = '/maplibre/maplibre-gl-worker.mjs';
const TILES = '/tiles/';

function isMapRequest(url: string): boolean {
  return (
    url.includes('/carte') || url.endsWith(WORKER_SUFFIX) || url.includes(TILES)
  );
}
const MAP_URL = /\/carte(#|$)/;

function theMapRequests(page: Page): string[] {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (isMapRequest(request.url())) requests.push(request.url());
  });
  return requests;
}

const bandLink = (page: Page) =>
  page.getByRole('link', { name: 'Ouvrir la carte' });

const headerLink = (page: Page) =>
  page.getByRole('banner').getByRole('link', { name: 'Carte' });

const workerRequests = (requests: string[]): string[] =>
  requests.filter((url) => url.endsWith(WORKER_SUFFIX));

test('L’accueil ne télécharge rien de la carte, même jusqu’au lien de la bande', async ({
  page,
}) => {
  const requests = theMapRequests(page);
  await page.goto('/');
  await expect(bandLink(page)).toBeVisible();
  await page.waitForLoadState('networkidle');

  await bandLink(page).scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');

  expect(requests).toEqual([]);
});

test('Le survol d’un lien de la carte prépare /carte sans ouvrir la carte', async ({
  page,
}) => {
  const requests = theMapRequests(page);
  await page.goto('/');

  await bandLink(page).hover();
  await expect.poll(() => requests.length).toBeGreaterThan(0);

  await headerLink(page).hover();
  await page.waitForLoadState('networkidle');

  expect(requests.length).toBeGreaterThan(0);
  expect(workerRequests(requests)).toEqual([]);
  expect(new URL(page.url()).pathname).toBe('/');
});

test('La prise de focus clavier du lien « Carte » prépare la carte, puis Entrée ouvre la carte et son worker', async ({
  page,
}) => {
  const requests = theMapRequests(page);
  await page.goto('/');

  const carte = headerLink(page);
  await carte.focus();
  await expect.poll(() => requests.length).toBeGreaterThan(0);
  expect(workerRequests(requests)).toEqual([]);

  await carte.press('Enter');
  await page.waitForURL(MAP_URL);
  await waitForMapIdle(page);
  await expect(page).toHaveURL(MAP_URL);
  await expect.poll(() => workerRequests(requests)).toHaveLength(1);
});

test('Le premier appui tactile ouvre la carte, et le retour arrière revient à l’accueil', async ({
  page,
}) => {
  const requests = theMapRequests(page);
  await page.goto('/');

  await bandLink(page).scrollIntoViewIfNeeded();
  expect(requests).toEqual([]);

  await bandLink(page).tap();
  await page.waitForURL(MAP_URL);
  await waitForMapIdle(page);

  await page.goBack();
  await expect(bandLink(page)).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
});

test('Le clic ouvre la carte aussitôt, même quand le préchargement a échoué', async ({
  page,
}) => {
  const requests = theMapRequests(page);
  await page.route('**/carte*', (route) =>
    route.request().resourceType() === 'document'
      ? route.continue()
      : route.abort(),
  );
  await page.goto('/');

  await bandLink(page).scrollIntoViewIfNeeded();
  await bandLink(page).hover();
  await expect.poll(() => requests.length).toBeGreaterThan(0);

  await bandLink(page).click();
  await page.waitForURL(MAP_URL);
  await waitForMapIdle(page);
});

test('Le lien de la carte s’ouvre dans un autre onglet', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await bandLink(page).scrollIntoViewIfNeeded();

  const [tab] = await Promise.all([
    context.waitForEvent('page'),
    bandLink(page).click({ modifiers: ['Control'] }),
  ]);
  await tab.waitForURL(MAP_URL);
  await waitForMapIdle(tab);
  await tab.close();
});
