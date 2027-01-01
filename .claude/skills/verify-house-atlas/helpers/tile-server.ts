import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { runPublishedContainer } from './docker-run.ts';
import { run } from './processes.ts';
import { ROOT, type RunState } from './state.ts';

const CONTAINER_PORT = 3000;
const POSTGRES_PORT = '5432';
const NetworksSchema = z.record(z.string(), z.unknown());

const tileContainer = (state: RunState): string => `${state.container}-tiles`;

function tileImage(): string {
  const compose = readFileSync(join(ROOT, 'docker-compose.yml'), 'utf8');
  const image = /image:\s*(\S*maplibre\/martin\S*)/.exec(compose)?.[1];
  if (image === undefined) {
    throw new Error('docker-compose.yml names no Martin image');
  }
  return image;
}

/** The compose Postgres, as a container on its Docker network. */
function databaseContainer(port: string): { name: string; network: string } {
  const name = run('docker', [
    'ps',
    '--filter',
    `publish=${port}`,
    '--format',
    '{{.Names}}',
  ]).output.trim();
  const networks = run('docker', [
    'inspect',
    '--format',
    '{{json .NetworkSettings.Networks}}',
    name,
  ]).output;
  const parsed: unknown = JSON.parse(networks);
  const network = Object.keys(NetworksSchema.parse(parsed))[0];
  if (name === '' || network === undefined) {
    throw new Error(`no Postgres container publishes port ${port}`);
  }
  return { name, network };
}

/** Starts Martin on the run's database and returns its host port; the password stays out of the command line. */
export async function startTileServer(state: RunState): Promise<number> {
  const url = new URL(state.databaseUrl);
  const { name, network } = databaseContainer(url.port);
  url.hostname = name;
  url.port = POSTGRES_PORT;
  const image = tileImage();
  const published = await runPublishedContainer({
    name: tileContainer(state),
    port: state.tilePort,
    env: { ...process.env, DATABASE_URL: url.toString() },
    args: (candidate) => [
      '--detach',
      '--rm',
      '--network',
      network,
      '--publish',
      `127.0.0.1:${candidate}:${CONTAINER_PORT}`,
      '--env',
      'DATABASE_URL',
      '--volume',
      `${join(ROOT, 'docker/martin.yaml')}:/martin.yaml:ro`,
      image,
      '--config',
      '/martin.yaml',
    ],
  });
  if (published.result.status !== 0) {
    throw new Error(
      `could not start the tile server:\n${published.result.output}`,
    );
  }
  return published.port;
}

export function stopTileServer(state: RunState): void {
  run('docker', ['rm', '--force', tileContainer(state)]);
}
