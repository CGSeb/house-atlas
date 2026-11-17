import { spawnSync } from 'node:child_process';
import { projectRoot, readHookInput } from './hook-input.ts';

const MAX_REPORTED_LINES = 80;

if (readHookInput()['stop_hook_active'] === true) {
  process.exit(0);
}

const status = spawnSync('git', ['status', '--porcelain'], {
  cwd: projectRoot,
  encoding: 'utf8',
});
if (status.status !== 0 || status.stdout.trim() === '') {
  process.exit(0);
}

const check = spawnSync('pnpm', ['-s', 'check', '--output-logs=errors-only'], {
  cwd: projectRoot,
  encoding: 'utf8',
});
if (check.status === 0) {
  process.exit(0);
}

const lines = `${check.stdout}${check.stderr}`.trimEnd().split('\n');
const report = lines.slice(-MAX_REPORTED_LINES).join('\n');
process.stdout.write(
  JSON.stringify({
    decision: 'block',
    reason: `pnpm check fails on the uncommitted changes. Fix every failure (never loosen a test or a rule), or tell the user plainly what still fails. Formatting failures are fixed by \`pnpm fix\`.\n\n${report}`,
  }),
);
