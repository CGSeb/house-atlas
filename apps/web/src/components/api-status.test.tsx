import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiStatus } from './api-status';

function answer(body: unknown, status = 200): void {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(Response.json(body, { status })),
  );
}

describe('ApiStatus', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('shows the PostGIS version when the API and the database are up', async () => {
    answer({ status: 'ok', database: 'up', postgis: '3.6.4' });

    render(await ApiStatus());

    expect(screen.getByText('API ok · PostGIS 3.6.4')).toBeDefined();
  });

  it('says the database is unreachable when the API reports it down', async () => {
    answer({ status: 'degraded', database: 'down', postgis: null });

    render(await ApiStatus());

    expect(screen.getByText('API ok · base injoignable')).toBeDefined();
  });

  it('says the API is unreachable when the request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new TypeError('fetch failed')),
    );

    render(await ApiStatus());

    expect(screen.getByText('API injoignable')).toBeDefined();
  });

  it('says the API is unreachable when it answers with an unexpected body', async () => {
    answer({ status: 'ok' });

    render(await ApiStatus());

    expect(screen.getByText('API injoignable')).toBeDefined();
  });
});
