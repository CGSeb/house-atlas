import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript-legacy';
import {
  type ChangedLines,
  parseChangedLines,
} from './check-changed-coverage.ts';

const CODE_FILE = /\.(ts|tsx|mts|js|mjs|jsx)$/;
const DIRECTIVE =
  /^(\/\/\/\s*<reference|\/\/\s*@ts-expect-error|(\/\/|\/\*)\s*(oxlint-|eslint-|prettier-ignore|v8 ignore|c8 ignore|istanbul ignore|webpackChunkName|@vite-ignore))/;

export interface AddedComment {
  file: string;
  line: number;
  text: string;
}

function isCodeFile(path: string): boolean {
  return CODE_FILE.test(path) && !path.endsWith('.d.ts');
}

export function isDirective(comment: string): boolean {
  return DIRECTIVE.test(comment);
}

export function commentsOf(source: string): { line: number; text: string }[] {
  const file = ts.createSourceFile(
    'file.tsx',
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const ranges = new Map<number, number>();
  const visit = (node: ts.Node): void => {
    for (const range of [
      ...(ts.getLeadingCommentRanges(source, node.getFullStart()) ?? []),
      ...(ts.getTrailingCommentRanges(source, node.getEnd()) ?? []),
    ]) {
      ranges.set(range.pos, range.end);
    }
    node.getChildren(file).forEach(visit);
  };
  visit(file);
  return [...ranges]
    .sort(([a], [b]) => a - b)
    .map(([pos, end]) => ({
      line: file.getLineAndCharacterOfPosition(pos).line + 1,
      text: source.slice(pos, end),
    }));
}

export function addedComments(
  changed: ChangedLines,
  read: (file: string) => string,
): AddedComment[] {
  return [...changed]
    .filter(([file]) => isCodeFile(file))
    .flatMap(([file, lines]) => {
      const added = new Set(lines);
      return commentsOf(read(file))
        .filter(({ line, text }) => added.has(line) && !isDirective(text))
        .map(({ line, text }) => ({ file, line, text }));
    });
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

function changedLines(root: string): ChangedLines {
  const base = git(root, ['merge-base', 'origin/main', 'HEAD']).trim();
  const changed = parseChangedLines(
    git(root, [
      'diff',
      '--unified=0',
      '--no-color',
      '--no-ext-diff',
      '--diff-filter=ACMR',
      base,
    ]),
  );
  const untracked = git(root, ['ls-files', '--others', '--exclude-standard']);
  for (const file of untracked.split('\n').filter(isCodeFile)) {
    const count = readFileSync(join(root, file), 'utf8').split('\n').length;
    changed.set(
      file,
      Array.from({ length: count }, (_, i) => i + 1),
    );
  }
  return changed;
}

if (import.meta.main) {
  const root = join(import.meta.dirname, '..');
  const found = addedComments(changedLines(root), (file) =>
    readFileSync(join(root, file), 'utf8'),
  );
  if (found.length > 0) {
    process.stderr.write(
      [
        'Comments added to the code. The code says what it does through its names: remove them (only tool directives such as `// oxlint-disable-next-line` or `// @ts-expect-error` stay):',
        ...found.map(
          ({ file, line, text }) =>
            `  - ${file}:${line}: ${text.split('\n')[0] ?? ''}`,
        ),
        '',
      ].join('\n'),
    );
    process.exit(1);
  }
  process.stdout.write('No comment added to the code.\n');
}
