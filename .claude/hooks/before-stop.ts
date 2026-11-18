import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  MAX_STOP_BLOCKS,
  decideStop,
  hasWorkToCheck,
} from '../../scripts/stop-gate.ts';
import { projectRoot, readHookInput } from './hook-input.ts';

const MAX_REPORTED_LINES = 80;

function git(...args: string[]): { ok: boolean; output: string } {
  const result = spawnSync('git', args, {
    cwd: projectRoot,
    encoding: 'utf8',
  });
  return { ok: result.status === 0, output: result.stdout };
}

const status = git('status', '--porcelain');
if (!status.ok) {
  process.exit(0);
}

const input = readHookInput()['session_id'];
const sessionId = typeof input === 'string' ? input : 'unknown';
const blocksFile = join(
  tmpdir(),
  `house-atlas-stop-blocks-${sessionId.replaceAll(/\W/g, '_')}`,
);

if (
  !hasWorkToCheck(
    status.output,
    git('rev-list', '--count', 'origin/main..HEAD').output,
  )
) {
  rmSync(blocksFile, { force: true });
  process.exit(0);
}

const check = spawnSync('pnpm', ['-s', 'check', '--output-logs=errors-only'], {
  cwd: projectRoot,
  encoding: 'utf8',
});
const previousBlocks = existsSync(blocksFile)
  ? Number(readFileSync(blocksFile, 'utf8')) || 0
  : 0;
const decision = decideStop(check.status === 0, previousBlocks);

if (decision === 'block') {
  writeFileSync(blocksFile, String(previousBlocks + 1));
  const lines = `${check.stdout}${check.stderr}`.trimEnd().split('\n');
  const report = lines.slice(-MAX_REPORTED_LINES).join('\n');
  process.stdout.write(
    JSON.stringify({
      decision: 'block',
      reason: `pnpm check fails on this branch (attempt ${previousBlocks + 1} of ${MAX_STOP_BLOCKS}). Fix every failure (never loosen a test or a rule), or tell the user plainly what still fails. Formatting failures are fixed by \`pnpm fix\`.\n\n${report}`,
    }),
  );
  process.exit(0);
}

rmSync(blocksFile, { force: true });
if (decision === 'give-up') {
  process.stdout.write(
    JSON.stringify({
      systemMessage: `pnpm check still fails after ${MAX_STOP_BLOCKS} attempts: this work is not done.`,
    }),
  );
}
