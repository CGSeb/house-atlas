import { spawnSync } from 'node:child_process';

const DOCKER_TIMEOUT_MS = 3000;

export const DOCKER_DOWN =
  'Docker does not answer: start Docker (Docker Desktop on Windows and macOS; this command never starts it), then run `pnpm test:browser` again';

export interface CommandResult {
  status: number | null;
}

function dockerInfo(): CommandResult {
  return spawnSync('docker', ['info', '--format', '{{.ServerVersion}}'], {
    timeout: DOCKER_TIMEOUT_MS,
    stdio: 'ignore',
  });
}

export function requireDocker(run: () => CommandResult = dockerInfo): void {
  if (run().status !== 0) {
    throw new Error(DOCKER_DOWN);
  }
}
