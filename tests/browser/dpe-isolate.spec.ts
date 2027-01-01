import { type Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';
import { openVisibleBuildings, waitForMapIdle } from './map.ts';

const FLAT_OPEN = '/carte#18/43.614343/1.495622/0/0';
const FLOREAL = '18/43.614343/1.495622';
const FLOREAL_ENTRY = '14 Rue Floréal, 31130 Balma, étiquette énergie D';

function label(page: Page, name: string) {
  return page
    .getByRole('group', { name: 'Étiquette énergie' })
    .getByRole('button', { name, exact: true });
}

test('Isoler puis comparer les étiquettes au clic : F, G, F, G puis tout', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FLAT_OPEN);
  await waitForMapIdle(page);
  const f = label(page, 'F');
  const g = label(page, 'G');
  await expect(f).toHaveAttribute('aria-pressed', 'true');
  await f.click();
  await expect(page).toHaveURL(new RegExp(`/carte\\?dpe=F#${FLOREAL}`));
  await expect(f).toHaveAttribute('aria-pressed', 'true');
  await expect(g).toHaveAttribute('aria-pressed', 'false');
  await expect(g).toHaveCSS('text-decoration-line', 'line-through');
  await expect(g).toHaveCSS('opacity', '0.3');
  await g.click();
  await expect(page).toHaveURL(new RegExp(`/carte\\?dpe=F,G#${FLOREAL}`));
  await page.reload();
  await waitForMapIdle(page);
  await expect(f).toHaveAttribute('aria-pressed', 'true');
  await expect(g).toHaveAttribute('aria-pressed', 'true');
  await expect(label(page, 'A')).toHaveAttribute('aria-pressed', 'false');
  await f.click();
  await expect(page).toHaveURL(new RegExp(`/carte\\?dpe=G#${FLOREAL}`));
  await expect(g).toHaveAttribute('aria-pressed', 'true');
  await expect(label(page, 'A')).toHaveAttribute('aria-pressed', 'false');
  await g.click();
  await expect(page).toHaveURL(new RegExp(`/carte#${FLOREAL}`));
  await expect(f).toHaveAttribute('aria-pressed', 'true');
  await expect(label(page, 'A')).toHaveAttribute('aria-pressed', 'true');
});

test('Les règles valent au clavier, pour « Sans DPE », en vue d’ensemble, et la liste suit', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(FLAT_OPEN);
  await waitForMapIdle(page);
  await label(page, 'F').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`/carte\\?dpe=F#${FLOREAL}`));
  const sansDpe = label(page, 'Sans DPE publié');
  await sansDpe.focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(new RegExp(`/carte\\?dpe=F,aucun#${FLOREAL}`));
  await expect(sansDpe).toHaveAttribute('aria-pressed', 'true');
  await expect(label(page, 'F')).toHaveAttribute('aria-pressed', 'true');
  await label(page, 'F').click();
  await expect(page).toHaveURL(new RegExp(`/carte\\?dpe=aucun#${FLOREAL}`));
  await sansDpe.click();
  await expect(page).toHaveURL(new RegExp(`/carte#${FLOREAL}`));
  await expect(sansDpe).toHaveAttribute('aria-pressed', 'true');
  const list = await openVisibleBuildings(page);
  await expect(list.getByRole('button', { name: FLOREAL_ENTRY })).toBeVisible();
  await page.goto('/carte#8/43.6/1.49');
  await waitForMapIdle(page);
  await label(page, 'B').click();
  await expect(page).toHaveURL(/\/carte\?dpe=B#8\/43\.6\/1\.49/);
  await expect(label(page, 'B')).toHaveAttribute('aria-pressed', 'true');
  await expect(label(page, 'A')).toHaveAttribute('aria-pressed', 'false');
});
