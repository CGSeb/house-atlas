import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { extname, isAbsolute, join, relative } from 'node:path';
import { field, projectRoot, readHookInput } from './hook-input.ts';

const LINTED_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.mts',
  '.js',
  '.mjs',
  '.jsx',
]);

const filePath = field(readHookInput()['tool_input'], 'file_path');
if (typeof filePath !== 'string' || !existsSync(filePath)) {
  process.exit(0);
}

const path = relative(projectRoot, filePath);
if (path.startsWith('..') || isAbsolute(path)) {
  process.exit(0);
}

const bin = (name: string): string =>
  join(projectRoot, 'node_modules', '.bin', name);

spawnSync(
  bin('prettier'),
  ['--write', '--ignore-unknown', '--log-level', 'silent', path],
  {
    cwd: projectRoot,
  },
);

if (LINTED_EXTENSIONS.has(extname(path))) {
  const lint = spawnSync(
    bin('oxlint'),
    ['--type-aware', '--deny-warnings', path],
    {
      cwd: projectRoot,
      encoding: 'utf8',
    },
  );
  if (lint.status !== 0) {
    process.stderr.write(
      `oxlint found problems in ${path}:\n${lint.stdout}${lint.stderr}`,
    );
    process.exit(2);
  }
}
