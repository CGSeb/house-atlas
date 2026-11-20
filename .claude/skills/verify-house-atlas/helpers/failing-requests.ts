import type { BrowserContext } from 'playwright-core';
import { type Cli, UsageError, option } from './cli.ts';

/** Turns `--fail-request /path/*` into a glob on the launched front; any other site is refused. */
export function failingPattern(base: string, path: string): string {
  if (!path.startsWith('/') || path.startsWith('//')) {
    throw new UsageError(
      `--fail-request takes a path of the front, such as /neighbourhoods/*/prices (got ${path})`,
    );
  }
  return `${base}${path}`;
}

/**
 * Answers 503 to the page's requests matching `--fail-request`, to show what a user sees when only that part of the app fails.
 * Requests the front's server sends itself are not seen by the browser.
 */
export async function failRequests(
  context: BrowserContext,
  base: string,
  cli: Cli,
): Promise<void> {
  const path = option(cli, 'fail-request');
  if (path === undefined) {
    return;
  }
  await context.route(failingPattern(base, path), (route) =>
    route.fulfill({ status: 503, body: 'Service Unavailable' }),
  );
}
