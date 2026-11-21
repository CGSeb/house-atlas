import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiBanner } from './api-banner';

const OUTAGE =
  'Le service est momentanément indisponible : certaines informations peuvent manquer.';

function answer(body: unknown, status = 200): void {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(Response.json(body, { status })),
  );
}

describe('ApiBanner', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('shows nothing when the API and its database answer', async () => {
    answer({ status: 'ok', database: 'up', postgis: '3.6.4' });

    const { container } = render(await ApiBanner());

    expect(container.textContent).toBe('');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('announces the outage when the API reports its database down', async () => {
    answer({ status: 'degraded', database: 'down', postgis: null });

    render(await ApiBanner());

    expect(screen.getByRole('alert').textContent).toBe(OUTAGE);
  });

  it('announces the outage when the API does not answer', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new TypeError('fetch failed')),
    );

    render(await ApiBanner());

    expect(screen.getByRole('alert').textContent).toBe(OUTAGE);
  });

  it('announces the outage when the API answers with an error', async () => {
    answer({ message: 'boom' }, 500);

    render(await ApiBanner());

    expect(screen.getByRole('alert').textContent).toBe(OUTAGE);
  });

  it('announces the outage when the API answers with an unexpected body', async () => {
    answer({ status: 'ok' });

    render(await ApiBanner());

    expect(screen.getByRole('alert').textContent).toBe(OUTAGE);
  });
});
