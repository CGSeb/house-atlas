import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { fetchAllPages, fetchBytes } from './http.ts';

afterEach(() => {
  vi.unstubAllGlobals();
});

const answer = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status });

describe('fetchAllPages', () => {
  it('follows next links until the last page', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(answer({ next: 'https://x/2', results: [1] }))
      .mockResolvedValueOnce(answer({ next: null, results: [2] }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(fetchAllPages('https://x/1', z.number())).resolves.toEqual([
      1, 2,
    ]);
  });

  it('stops on an empty page even with a next link', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(answer({ next: 'https://x/2', results: [] })),
    );
    await expect(fetchAllPages('https://x/1', z.number())).resolves.toEqual([]);
  });
});

describe('fetchBytes', () => {
  it('returns undefined for a missing file', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(answer({}, 404)),
    );
    await expect(fetchBytes('https://x/none')).resolves.toBeUndefined();
  });

  it('fails on another error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(answer({}, 403)),
    );
    await expect(fetchBytes('https://x/secret')).rejects.toThrow('403');
  });
});
