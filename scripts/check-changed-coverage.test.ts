import { describe, expect, it } from 'vitest';
import {
  type LineHits,
  addLcovReport,
  evaluateCoverage,
  isCoveredSource,
  parseChangedLines,
} from './check-changed-coverage.ts';

const FILE = 'apps/api/src/health/health.service.ts';
const project = { dir: 'apps/api', root: '/repo' };

const hitsFor = (lines: [number, number][]): LineHits =>
  new Map([[FILE, new Map(lines)]]);

describe('isCoveredSource', () => {
  it('keeps product code', () => {
    expect(isCoveredSource(FILE)).toBe(true);
    expect(isCoveredSource('apps/web/src/app/page.tsx')).toBe(true);
  });

  it.each([
    'apps/api/src/health/health.service.spec.ts',
    'apps/web/src/components/api-status.test.tsx',
    'apps/web/src/types.d.ts',
    'apps/web/src/components/building-panel.stories.tsx',
    'apps/api/test/database.ts',
    'scripts/check-structure.ts',
  ])('skips %s', (path) => {
    expect(isCoveredSource(path)).toBe(false);
  });
});

describe('parseChangedLines', () => {
  it('reads every added range of every file', () => {
    const diff = [
      `diff --git a/${FILE} b/${FILE}`,
      `--- a/${FILE}`,
      `+++ b/${FILE}`,
      '@@ -3 +3,2 @@ context',
      '+one',
      '+two',
      '@@ -9,0 +11 @@',
      '+three',
      '+++ b/apps/web/src/app/page.tsx',
      '@@ -1,2 +1,0 @@',
    ].join('\n');
    expect(parseChangedLines(diff)).toEqual(
      new Map([
        [FILE, [3, 4, 11]],
        ['apps/web/src/app/page.tsx', []],
      ]),
    );
  });
});

describe('addLcovReport', () => {
  it('adds the hits of several reports, with relative or absolute paths', () => {
    const hits: LineHits = new Map();
    addLcovReport(
      hits,
      'SF:src/health/health.service.ts\nDA:1,0\nDA:2,1\nend_of_record',
      project,
    );
    addLcovReport(hits, `SF:/repo/${FILE}\nDA:1,3\nend_of_record`, project);
    expect(hits.get(FILE)).toEqual(
      new Map([
        [1, 3],
        [2, 1],
      ]),
    );
  });
});

describe('evaluateCoverage', () => {
  it('passes at the threshold and ignores lines without code', () => {
    const changed = new Map([[FILE, [1, 2, 3, 4, 5, 6]]]);
    const hits = hitsFor([
      [1, 1],
      [2, 1],
      [3, 1],
      [4, 1],
      [5, 0],
    ]);
    expect(evaluateCoverage(changed, hits)).toMatchObject({
      covered: 4,
      total: 5,
      passed: true,
      uncovered: new Map([[FILE, [5]]]),
    });
  });

  it('fails below the threshold', () => {
    const changed = new Map([[FILE, [1, 2]]]);
    const hits = hitsFor([
      [1, 1],
      [2, 0],
    ]);
    expect(evaluateCoverage(changed, hits).passed).toBe(false);
  });

  it('counts a file missing from the reports as uncovered', () => {
    const result = evaluateCoverage(new Map([[FILE, [1]]]), new Map());
    expect(result).toMatchObject({ covered: 0, total: 1, passed: false });
  });

  it('passes when no executable line changed', () => {
    expect(evaluateCoverage(new Map(), new Map()).passed).toBe(true);
  });
});
