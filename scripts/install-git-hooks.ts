import { spawnSync } from 'node:child_process';

function gitPath(flag: string): string | undefined {
  const result = spawnSync(
    'git',
    ['rev-parse', '--path-format=absolute', flag],
    { encoding: 'utf8' },
  );
  return result.status === 0 ? result.stdout.trim() : undefined;
}

const gitDir = gitPath('--git-dir');

// Worktrees share one hooks folder: installing from a worktree would point it at a path that disappears with it.
if (gitDir !== undefined && gitDir === gitPath('--git-common-dir')) {
  const result = spawnSync('lefthook', ['install'], { stdio: 'inherit' });
  process.exit(result.status ?? 1);
}
