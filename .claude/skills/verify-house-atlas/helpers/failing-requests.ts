import type { BrowserContext } from 'playwright-core';
import { type Cli, UsageError, option } from './cli.ts';

export function failingPattern(base: string, path: string): string {
  if (!path.startsWith('/') || path.startsWith('//')) {
    throw new UsageError(
      `--fail-request takes a path of the front, such as /neighbourhoods/*/prices (got ${path})`,
    );
  }
  return `${base}${path}`;
}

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
