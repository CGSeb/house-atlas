import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { isAbsolute, join, posix, relative } from 'node:path';

const MINIMUM_PERCENT = 80;

export type ChangedLines = Map<string, number[]>;
export type LineHits = Map<string, Map<number, number>>;

export interface CoverageResult {
  covered: number;
  total: number;
  passed: boolean;
  uncovered: Map<string, number[]>;
}

const PROJECTS = [
  {
    dir: 'apps/api',
    reports: ['coverage/unit/lcov.info', 'coverage/e2e/lcov.info'],
  },
  { dir: 'apps/web', reports: ['coverage/lcov.info'] },
];
const SOURCE_FOLDERS = PROJECTS.map(({ dir }) => `${dir}/src`);
const HUNK = /^@@ -\S+ \+(\d+)(?:,(\d+))? @@/;

/** Product code only: tests and type declarations have nothing to cover. */
export function isCoveredSource(path: string): boolean {
  return (
    /^apps\/(api|web)\/src\/.+\.tsx?$/.test(path) &&
    !/\.(test|spec|e2e-spec|stories)\.tsx?$|\.d\.ts$/.test(path)
  );
}

/** Lines added or changed, per file, from a `git diff --unified=0`. */
export function parseChangedLines(diff: string): ChangedLines {
  const changed: ChangedLines = new Map();
  let file: string | undefined;
  for (const line of diff.split('\n')) {
    if (line.startsWith('+++ ')) {
      file = line.startsWith('+++ b/') ? line.slice(6) : undefined;
      continue;
    }
    const hunk = HUNK.exec(line);
    if (hunk !== null && file !== undefined) {
      const start = Number(hunk[1]);
      const count = Number(hunk[2] ?? '1');
      const lines = Array.from({ length: count }, (_, i) => start + i);
      changed.set(file, [...(changed.get(file) ?? []), ...lines]);
    }
  }
  return changed;
}

/** Adds an lcov report to `hits`; lines reported by several test suites add up. */
export function addLcovReport(
  hits: LineHits,
  report: string,
  project: { dir: string; root: string },
): void {
  let lines: Map<number, number> | undefined;
  for (const line of report.split('\n')) {
    if (line.startsWith('SF:')) {
      const path = line.slice(3).trim();
      const file = isAbsolute(path)
        ? relative(project.root, path)
        : posix.join(project.dir, path);
      lines = hits.get(file) ?? new Map<number, number>();
      hits.set(file, lines);
    } else if (line.startsWith('DA:') && lines !== undefined) {
      const [number = 0, count = 0] = line.slice(3).split(',').map(Number);
      lines.set(number, (lines.get(number) ?? 0) + count);
    }
  }
}

/** A file missing from the reports counts as uncovered; lines with no code are ignored. */
export function evaluateCoverage(
  changed: ChangedLines,
  hits: LineHits,
): CoverageResult {
  let covered = 0;
  let total = 0;
  const uncovered = new Map<string, number[]>();
  for (const [file, lines] of changed) {
    const fileHits = hits.get(file);
    const executable = lines.filter(
      (line) => fileHits === undefined || fileHits.has(line),
    );
    const missed = executable.filter(
      (line) => (fileHits?.get(line) ?? 0) === 0,
    );
    total += executable.length;
    covered += executable.length - missed.length;
    if (missed.length > 0) {
      uncovered.set(file, missed);
    }
  }
  const passed = total === 0 || (covered / total) * 100 >= MINIMUM_PERCENT;
  return { covered, total, passed, uncovered };
}

function git(root: string, args: string[]): string {
  const result = spawnSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.status !== 0) {
    throw new Error(`git ${args.join(' ')} failed: ${result.stderr.trim()}`);
  }
  return result.stdout;
}

function changedSourceLines(root: string): ChangedLines {
  const base = git(root, ['merge-base', 'origin/main', 'HEAD']).trim();
  const diff = git(root, [
    'diff',
    '--unified=0',
    '--no-color',
    '--no-ext-diff',
    '--diff-filter=ACMR',
    base,
    '--',
    ...SOURCE_FOLDERS,
  ]);
  const changed = parseChangedLines(diff);
  const untracked = git(root, [
    'ls-files',
    '--others',
    '--exclude-standard',
    '--',
    ...SOURCE_FOLDERS,
  ]);
  for (const file of untracked.split('\n').filter(Boolean)) {
    const count = readFileSync(join(root, file), 'utf8').split('\n').length;
    changed.set(
      file,
      Array.from({ length: count }, (_, i) => i + 1),
    );
  }
  return new Map([...changed].filter(([file]) => isCoveredSource(file)));
}

function readReports(root: string): LineHits {
  const hits: LineHits = new Map();
  for (const { dir, reports } of PROJECTS) {
    for (const report of reports) {
      const path = join(root, dir, report);
      if (!existsSync(path)) {
        throw new Error(`${dir}/${report} is missing: run the tests first`);
      }
      addLcovReport(hits, readFileSync(path, 'utf8'), { dir, root });
    }
  }
  return hits;
}

function describeFailure(result: CoverageResult): string {
  const files = [...result.uncovered].map(
    ([file, lines]) => `  - ${file}: ${lines.join(', ')}`,
  );
  return [
    `Changed code coverage: ${result.covered} of ${result.total} lines, below ${MINIMUM_PERCENT}%. Test these lines:`,
    ...files,
    '',
  ].join('\n');
}

if (import.meta.main) {
  const root = join(import.meta.dirname, '..');
  const result = evaluateCoverage(changedSourceLines(root), readReports(root));
  if (!result.passed) {
    process.stderr.write(describeFailure(result));
    process.exit(1);
  }
  process.stdout.write(
    `Changed code coverage: ${result.covered} of ${result.total} lines.\n`,
  );
}
