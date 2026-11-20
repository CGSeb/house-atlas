import { describe, expect, it } from 'vitest';
import { addedComments, commentsOf, isDirective } from './check-comments.ts';

const source = [
  "import { x } from './x.js';",
  '/** Says what x does. */',
  'export const y = x; // restates y',
  '// oxlint-disable-next-line max-params',
  'const url = "http://example.com"; // @ts-expect-error',
  'const z = <div>{/* in JSX */}</div>;',
  'const w = <a href="/x">http://example.com</a>;',
].join('\n');

describe('commentsOf', () => {
  it('finds line, block and JSX comments, not slashes in strings', () => {
    expect(commentsOf(source).map(({ line }) => line)).toEqual([2, 3, 4, 5, 6]);
  });
});

describe('isDirective', () => {
  it('keeps the comments a tool reads', () => {
    expect(isDirective('// oxlint-disable-next-line max-params')).toBe(true);
    expect(isDirective('// @ts-expect-error')).toBe(true);
    expect(isDirective('/* v8 ignore next */')).toBe(true);
    expect(isDirective('/// <reference types="vite/client" />')).toBe(true);
  });

  it('refuses a comment written for a reader', () => {
    expect(isDirective('/** Says what x does. */')).toBe(false);
    expect(isDirective('// why this is needed')).toBe(false);
  });
});

describe('addedComments', () => {
  it('reports only comments on added lines of code files', () => {
    const changed = new Map([
      ['apps/web/src/a.tsx', [2, 4, 6]],
      ['docs/notes.md', [1]],
    ]);
    expect(addedComments(changed, () => source)).toEqual([
      { file: 'apps/web/src/a.tsx', line: 2, text: '/** Says what x does. */' },
      { file: 'apps/web/src/a.tsx', line: 6, text: '/* in JSX */' },
    ]);
  });

  it('ignores type declarations', () => {
    expect(
      addedComments(new Map([['apps/web/next-env.d.ts', [1]]]), () => '// x'),
    ).toEqual([]);
  });
});
