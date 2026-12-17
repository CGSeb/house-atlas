import { spawnSync } from 'node:child_process';

const DOCKER_ATTEMPT_TIMEOUT_MS = 15_000;
const DOCKER_ATTEMPTS = 4;

export const DOCKER_DOWN =
  'Docker does not answer: start Docker (Docker Desktop on Windows and macOS; this command never starts it), then run `pnpm test:browser` again';

export interface CommandResult {
  status: number | null;
  timedOut: boolean;
}

function dockerInfo(): CommandResult {
  const result = spawnSync(
    'docker',
    ['info', '--format', '{{.ServerVersion}}'],
    {
      timeout: DOCKER_ATTEMPT_TIMEOUT_MS,
      stdio: 'ignore',
    },
  );
  const code =
    result.error && 'code' in result.error ? result.error.code : undefined;
  return { status: result.status, timedOut: code === 'ETIMEDOUT' };
}

export function requireDocker(run: () => CommandResult = dockerInfo): void {
  for (let attempt = 1; attempt <= DOCKER_ATTEMPTS; attempt += 1) {
    const result = run();
    if (result.status === 0) {
      return;
    }
    if (!result.timedOut) {
      break;
    }
  }
  throw new Error(DOCKER_DOWN);
}
