import { defineConfig } from '@playwright/test';
import { LAUNCH_OPTIONS } from '@house-atlas/verify/browser-connection.ts';

const wsEndpoint = process.env['BROWSER_TESTS_WS_ENDPOINT'];
const baseURL = process.env['BROWSER_TESTS_BASE_URL'];

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  outputDir: 'test-results',
  fullyParallel: true,
  retries: 0,
  timeout: 60_000,
  reporter: 'list',
  expect: { timeout: 10_000 },
  use: {
    ...(baseURL === undefined ? {} : { baseURL }),
    ...(wsEndpoint === undefined
      ? {}
      : {
          connectOptions: {
            wsEndpoint,
            headers: {
              'x-playwright-launch-options': JSON.stringify(LAUNCH_OPTIONS),
            },
          },
        }),
    viewport: { width: 1280, height: 800 },
    locale: 'fr-FR',
    colorScheme: 'light',
    actionTimeout: 10_000,
    navigationTimeout: 10_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
});
