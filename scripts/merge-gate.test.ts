import { describe, expect, it } from 'vitest';
import {
  type ChangedFile,
  type PullRequestFacts,
  SERENITY_THRESHOLD,
  decideMerge,
  gateFailures,
  measureDiff,
} from './merge-gate.ts';

const file = (
  filename: string,
  patch = '+const x = 1;',
  status = 'modified',
): ChangedFile => ({ filename, status, additions: 10, deletions: 2, patch });

const SPEC = {
  path: 'docs/product/specs/002-fiche-habitation.md',
  content: '# 002\n\nStatut : fait\n\n- [x] Une fiche s’ouvre.\n',
};

const ready = (
  overrides: Partial<PullRequestFacts> = {},
): PullRequestFacts => ({
  state: 'OPEN',
  isDraft: false,
  baseRefName: 'main',
  headRefName: 'feat/002-fiche-habitation',
  checks: [
    { name: 'Check', conclusion: 'SUCCESS' },
    { name: 'Audit', conclusion: 'SKIPPED' },
  ],
  behindBy: 0,
  files: [file('apps/web/src/app/page.tsx'), file(SPEC.path)],
  closingIssues: [{ number: 26, labels: ['spec', 'agent:review'] }],
  specs: [SPEC],
  ...overrides,
});

describe('gateFailures', () => {
  it('passes a finished feature pull request', () => {
    expect(gateFailures(ready())).toEqual([]);
  });

  it.each<[string, Partial<PullRequestFacts>, string]>([
    ['a draft', { isDraft: true }, 'draft'],
    ['a merged pull request', { state: 'MERGED' }, 'MERGED'],
    ['another base', { baseRefName: 'release' }, 'base branch'],
    ['a chore branch', { headRefName: 'chore/x' }, 'not a feat/'],
    ['a stale branch', { behindBy: 2 }, '2 commit(s) behind'],
    ['no CI', { checks: [] }, 'no CI check'],
    [
      'a pending check',
      { checks: [{ name: 'Check', conclusion: 'PENDING' }] },
      'Check is PENDING',
    ],
    [
      'a failed check',
      { checks: [{ name: 'Verify', conclusion: 'FAILURE' }] },
      'Verify is FAILURE',
    ],
    ['no closed issue', { closingIssues: [] }, 'exactly one issue'],
    [
      'an issue outside the queue',
      { closingIssues: [{ number: 3, labels: ['bug'] }] },
      'not labelled spec',
    ],
    ['no spec', { specs: [] }, 'exactly one spec'],
    [
      'a spec still marked ready',
      { specs: [{ ...SPEC, content: 'Statut : prêt\n- [x] a' }] },
      'not marked',
    ],
    [
      'an unproven criterion',
      { specs: [{ ...SPEC, content: 'Statut : fait\n- [x] a\n- [ ] b' }] },
      'unproven criterion',
    ],
  ])('stops %s', (_name, overrides, reason) => {
    expect(gateFailures(ready(overrides)).join('\n')).toContain(reason);
  });

  it.each([
    'scripts/check-product.ts',
    '.claude/settings.json',
    '.claude/skills/verify-house-atlas/helpers/verify.ts',
    '.github/workflows/ci.yml',
    'apps/web/AGENTS.md',
    'apps/api/.oxlintrc.json',
    'apps/web/.dependency-cruiser.cjs',
    'apps/api/vitest.e2e.config.ts',
    'packages/tsconfig/base.json',
    'pnpm-workspace.yaml',
    'docs/product/vision.md',
  ])('leaves the rules in %s to a person', (path) => {
    const files = [file(path)];
    expect(gateFailures(ready({ files }))).toEqual([
      `${path} holds project rules or tooling`,
    ]);
  });

  it('lets a feature update its verify sheet', () => {
    const files = [file('.claude/skills/verify-house-atlas/features/sheet.md')];
    expect(gateFailures(ready({ files }))).toEqual([]);
  });

  it.each([
    '+// oxlint-disable-next-line max-lines -- too long',
    '+  // @ts-expect-error',
    "+it.skip('opens the sheet', () => {",
    "+describe.only('sheet', () => {",
  ])('stops a suppression: %s', (line) => {
    const files = [file('apps/web/src/a.ts', `@@ -1 +1 @@\n${line}`)];
    expect(gateFailures(ready({ files }))).toEqual([
      'apps/web/src/a.ts adds a lint, type or test suppression',
    ]);
  });

  it('ignores a suppression the diff removes', () => {
    const files = [file('apps/web/src/a.ts', '-// @ts-expect-error\n+ok();')];
    expect(gateFailures(ready({ files }))).toEqual([]);
  });

  it('accepts an additive migration', () => {
    const sql = '+CREATE TABLE "iris_zone" ("code" text PRIMARY KEY);';
    const files = [file('apps/api/drizzle/1_iris/migration.sql', sql, 'added')];
    expect(gateFailures(ready({ files }))).toEqual([]);
  });

  it.each([
    '+DROP TABLE "parcel";',
    '+ALTER TABLE "a" DROP COLUMN "b";',
    '+ALTER TABLE "a" ALTER COLUMN "b" SET DATA TYPE integer;',
    '+ALTER TABLE "a" RENAME COLUMN "b" TO "c";',
    '+DELETE FROM "a";',
  ])('stops a destructive migration: %s', (sql) => {
    const files = [file('apps/api/drizzle/2_x/migration.sql', sql, 'added')];
    expect(gateFailures(ready({ files }))).toEqual([
      'apps/api/drizzle/2_x/migration.sql adds a destructive migration',
    ]);
  });

  it('stops a change to an existing migration', () => {
    const files = [file('apps/api/drizzle/1_postgis/migration.sql', '+-- x')];
    expect(gateFailures(ready({ files }))).toEqual([
      'apps/api/drizzle/1_postgis/migration.sql changes an existing migration',
    ]);
  });
});

describe('measureDiff', () => {
  it('measures the code, not the lockfile, snapshots or sheets', () => {
    const files = [
      file('apps/web/src/a.ts'),
      file('pnpm-lock.yaml'),
      file('apps/api/drizzle/2_x/snapshot.json', '', 'added'),
      file('apps/api/drizzle/2_x/migration.sql', '', 'added'),
      file('.claude/skills/verify-house-atlas/features/sheet.md'),
      file('apps/web/package.json'),
    ];
    expect(measureDiff(files)).toEqual({
      changedLines: 36,
      files: 6,
      migrationsAdded: ['apps/api/drizzle/2_x/migration.sql'],
      packageFilesChanged: ['apps/web/package.json'],
    });
  });
});

describe('decideMerge', () => {
  it('merges a calm pull request that passes every gate', () => {
    expect(decideMerge([], SERENITY_THRESHOLD)).toEqual({ outcome: 'merge' });
  });

  it('hands a low score to a person', () => {
    expect(decideMerge([], SERENITY_THRESHOLD - 1)).toEqual({
      outcome: 'handoff',
      reasons: [`serenity 79 is below ${SERENITY_THRESHOLD}`],
    });
  });

  it('hands a failed gate to a person whatever the score', () => {
    expect(decideMerge(['CI check Check is FAILURE'], 100)).toEqual({
      outcome: 'handoff',
      reasons: ['CI check Check is FAILURE'],
    });
  });

  it('refuses a score that is not a number', () => {
    expect(decideMerge([], Number('high')).outcome).toBe('handoff');
  });
});
