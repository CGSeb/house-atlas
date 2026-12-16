import type { BrowserContext } from '@playwright/test';
import { offlineStyle } from '@house-atlas/verify/offline-basemap.ts';

export type OutsideAnswer = 'offline-style' | 'refuse';

export function answerOutside(url: string): OutsideAnswer {
  const { hostname, pathname } = new URL(url);
  return hostname === 'data.geopf.fr' && pathname.endsWith('.json')
    ? 'offline-style'
    : 'refuse';
}

export async function keepPageLocal(
  context: BrowserContext,
  base: string,
): Promise<void> {
  const { origin } = new URL(base);
  await context.route(
    (url) => url.origin !== origin,
    (route) =>
      answerOutside(route.request().url()) === 'offline-style'
        ? route.fulfill({ json: offlineStyle() })
        : route.abort('blockedbyclient'),
  );
}
