import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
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

/** Starts Martin on the run's database; the password stays out of the command line. */
export function startTileServer(state: RunState): void {
  const url = new URL(state.databaseUrl);
  const { name, network } = databaseContainer(url.port);
  url.hostname = name;
  url.port = POSTGRES_PORT;
  const result = run(
    'docker',
    [
      'run',
      '--detach',
      '--rm',
      '--name',
      tileContainer(state),
      '--network',
      network,
      '--publish',
      `127.0.0.1:${state.tilePort}:${CONTAINER_PORT}`,
      '--env',
      'DATABASE_URL',
      tileImage(),
      '--listen-addresses',
      `0.0.0.0:${CONTAINER_PORT}`,
    ],
    { env: { ...process.env, DATABASE_URL: url.toString() } },
  );
  if (result.status !== 0) {
    throw new Error('could not start the tile server container');
  }
}

export function stopTileServer(state: RunState): void {
  run('docker', ['rm', '--force', tileContainer(state)]);
}
