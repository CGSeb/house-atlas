import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetFake } from '../../../test/maplibre-fake';
import { resolveServerTree } from '../../../test/server-tree';
import MapPage from './page';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: vi.fn<(href: string) => void>() }),
}));

vi.mock('maplibre-gl', () => import('../../../test/maplibre-fake'));

function health(database: 'up' | 'down'): void {
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>().mockResolvedValue(
      Response.json({
        status: database === 'up' ? 'ok' : 'degraded',
        database,
        postgis: database === 'up' ? '3.6.4' : null,
      }),
    ),
  );
}

describe('the map page', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  it('announces the outage of the API on the map', async () => {
    health('down');

    render(await resolveServerTree(MapPage()));

    expect(
      screen.getByRole('heading', { level: 1, name: 'House Atlas' }),
    ).toBeDefined();
    expect(screen.getByRole('alert').textContent).toBe(
      'Le service est momentanément indisponible : certaines informations peuvent manquer.',
    );
  });

  it('shows no banner when the API answers', async () => {
    health('up');

    render(await resolveServerTree(MapPage()));

    expect(
      screen.getByRole('heading', { level: 1, name: 'House Atlas' }),
    ).toBeDefined();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('ends with the site footer, under the map and its panel', async () => {
    health('up');

    render(await resolveServerTree(MapPage()));

    const footer = screen.getByRole('contentinfo');
    const main = screen.getByRole('main');
    expect(main.contains(footer)).toBe(false);
    expect(
      main.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      screen
        .getByRole('link', { name: 'Sources des données' })
        .getAttribute('href'),
    ).toBe('/sources');
  });
});
