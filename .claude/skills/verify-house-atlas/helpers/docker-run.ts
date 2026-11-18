import { setTimeout as sleep } from 'node:timers/promises';
import { type RunResult, freePort, run } from './processes.ts';

const ATTEMPTS = 6;
const RETRY_DELAY_MS = 500;

interface PublishAttempts {
  port: number;
  start: (port: number) => RunResult;
  remove: () => void;
  nextPort: () => Promise<number>;
}

interface Published {
  result: RunResult;
  port: number;
}

/** Docker Desktop refuses some ports that look free: try another one, on that error only. */
export async function publishOnAvailablePort({
  port: firstPort,
  start,
  remove,
  nextPort,
}: PublishAttempts): Promise<Published> {
  let port = firstPort;
  let result = start(port);
  for (let attempt = 1; attempt < ATTEMPTS; attempt += 1) {
    if (!result.output.includes('ports are not available')) {
      return { result, port };
    }
    remove();
    port = await nextPort();
    result = start(port);
  }
  return { result, port };
}

interface PublishedContainer {
  name: string;
  port: number;
  args: (port: number) => readonly string[];
  env?: NodeJS.ProcessEnv;
}

/** `docker run` for a named container; returns the host port it really published. */
export async function runPublishedContainer({
  name,
  port,
  args,
  env = process.env,
}: PublishedContainer): Promise<Published> {
  return publishOnAvailablePort({
    port,
    start: (candidate) =>
      run('docker', ['run', '--name', name, ...args(candidate)], { env }),
    remove: () => run('docker', ['rm', '--force', name]),
    nextPort: async () => {
      await sleep(RETRY_DELAY_MS);
      return freePort();
    },
  });
}
