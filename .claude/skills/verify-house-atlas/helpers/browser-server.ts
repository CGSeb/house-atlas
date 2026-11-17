import { createRequire } from 'node:module';
import { z } from 'zod';
import { run } from './processes.ts';

const require = createRequire(import.meta.url);
const PackageSchema = z.object({ version: z.string() });

/** The Playwright server must run the same version as the `playwright-core` client. */
const PLAYWRIGHT_VERSION = PackageSchema.parse(
  require('playwright-core/package.json'),
).version;

const BROWSER_IMAGE = `mcr.microsoft.com/playwright:v${PLAYWRIGHT_VERSION}-noble`;

const CONTAINER_PORT = 3000;

/** Starts a Playwright browser server in Docker; the app is reached through host.docker.internal. */
export function startBrowserServer(container: string, port: number): void {
  const result = run('docker', [
    'run',
    '--detach',
    '--rm',
    '--init',
    '--name',
    container,
    '--add-host=host.docker.internal:host-gateway',
    '--publish',
    `127.0.0.1:${port}:${CONTAINER_PORT}`,
    '--user',
    'pwuser',
    '--workdir',
    '/home/pwuser',
    BROWSER_IMAGE,
    '/bin/sh',
    '-c',
    `npx -y playwright@${PLAYWRIGHT_VERSION} run-server --port ${CONTAINER_PORT} --host 0.0.0.0`,
  ]);
  if (result.status !== 0) {
    throw new Error(`could not start the browser container:\n${result.output}`);
  }
}

export function isBrowserServerRunning(container: string): boolean {
  const result = run('docker', [
    'inspect',
    '--format',
    '{{.State.Running}}',
    container,
  ]);
  return result.status === 0 && result.output.trim() === 'true';
}

export function stopBrowserServer(container: string): void {
  run('docker', ['rm', '--force', container]);
}

export function browserServerLogs(container: string): string {
  return run('docker', ['logs', '--tail', '20', container]).output;
}
