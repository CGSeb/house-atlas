import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const DEFAULT_RUNS = 10;
const SEED_LIMIT = 1_000_000;

export interface StressOptions {
  runs: number;
  seed: number;
}

function wholeNumber(name: string, text: string, minimum: number): number {
  const value = Number(text);
  if (!/^\d+$/.test(text) || value < minimum) {
    throw new Error(
      `--${name} takes a whole number of at least ${minimum}, not "${text}"`,
    );
  }
  return value;
}

export function stressOptions(
  args: string[],
  randomSeed: () => number = () => Math.floor(Math.random() * SEED_LIMIT),
): StressOptions {
  const { values } = parseArgs({
    args,
    options: { runs: { type: 'string' }, seed: { type: 'string' } },
  });
  return {
    runs:
      values.runs === undefined
        ? DEFAULT_RUNS
        : wholeNumber('runs', values.runs, 1),
    seed:
      values.seed === undefined
        ? randomSeed()
        : wholeNumber('seed', values.seed, 0),
  };
}

export function seedsOf({ runs, seed }: StressOptions): number[] {
  return Array.from({ length: runs }, (_, index) => seed + index);
}

export function summaryOf(seeds: number[], failed: number[]): string {
  if (failed.length === 0) return `Stress: ${seeds.length} runs passed.\n`;
  return [
    `Stress: ${failed.length} of ${seeds.length} runs failed. Replay one with:`,
    ...failed.map((seed) => `  pnpm stress --runs 1 --seed ${seed}`),
    '',
  ].join('\n');
}

function passes(seed: number): boolean {
  process.stdout.write(`\nStress run with seed ${seed}\n`);
  const run = spawnSync(
    'pnpm',
    [
      '--filter',
      '@house-atlas/web',
      'run',
      'test:stress',
      `--sequence.seed=${seed}`,
    ],
    { cwd: join(import.meta.dirname, '..'), stdio: 'inherit' },
  );
  if (run.error !== undefined) throw run.error;
  return run.status === 0;
}

if (import.meta.main) {
  const seeds = seedsOf(stressOptions(process.argv.slice(2)));
  const failed = seeds.filter((seed) => !passes(seed));
  process.stdout.write(`\n${summaryOf(seeds, failed)}`);
  if (failed.length > 0) process.exit(1);
}
