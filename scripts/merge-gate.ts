/** Lowest serenity score at which an agent may merge its own pull request. */
export const SERENITY_THRESHOLD = 80;

export interface ChangedFile {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  patch?: string | undefined;
}

export interface CheckResult {
  name: string;
  /** `SUCCESS`, `FAILURE`, `PENDING`… once completed, `PENDING` before. */
  conclusion: string;
}

export interface PullRequestFacts {
  state: string;
  isDraft: boolean;
  baseRefName: string;
  headRefName: string;
  checks: CheckResult[];
  behindBy: number;
  files: ChangedFile[];
  closingIssues: { number: number; labels: string[] }[];
  /** The spec files the pull request changes, as they are on its head. */
  specs: { path: string; content: string }[];
}

/**
 * Paths that hold the rules an agent is graded by. A pull request that changes them needs a person,
 * whatever its score.
 */
const PROTECTED_PATHS: readonly RegExp[] = [
  /^\.claude\/(?!skills\/verify-house-atlas\/features\/)/,
  /^\.github\//,
  /^scripts\//,
  /^packages\/tsconfig\//,
  /(^|\/)AGENTS\.md$/,
  /^CLAUDE\.md$/,
  /^docs\/product\/vision\.md$/,
  /(^|\/)\.oxlintrc\.json$/,
  /(^|\/)\.?dependency-cruiser[^/]*$/,
  /(^|\/)vitest[^/]*\.config\.[cm]?ts$/,
  /^(knip\.json|lefthook\.yml|\.lefthookrc|turbo\.json|tsconfig\.json|pnpm-workspace\.yaml)$/,
  /^\.prettier(rc|ignore)/,
];

const SUPPRESSIONS =
  /oxlint-disable|eslint-disable|@ts-ignore|@ts-expect-error|@ts-nocheck|\b(it|test|describe)\.(skip|only|todo)\b/;

const DESTRUCTIVE_SQL =
  /\b(DROP\s+(TABLE|COLUMN|INDEX|SCHEMA|TYPE|VIEW)|TRUNCATE|DELETE\s+FROM|RENAME\s+(TO|COLUMN)|ALTER\s+COLUMN\s+\S+\s+(SET\s+DATA\s+)?TYPE)\b/i;

const PASSING_CONCLUSIONS = new Set(['SUCCESS', 'NEUTRAL', 'SKIPPED']);

const MIGRATIONS = /^apps\/api\/drizzle\//;

const UNMEASURED = [
  /^pnpm-lock\.yaml$/,
  /^apps\/api\/drizzle\/.*snapshot\.json$/,
  /^\.claude\/skills\/verify-house-atlas\/features\//,
];

function addedLines(file: ChangedFile): string[] {
  return (file.patch ?? '')
    .split('\n')
    .filter((line) => line.startsWith('+') && !line.startsWith('+++'));
}

function pullRequestFailures(facts: PullRequestFacts): string[] {
  return [
    facts.state === 'OPEN' ? undefined : `the pull request is ${facts.state}`,
    facts.isDraft ? 'the pull request is a draft' : undefined,
    facts.baseRefName === 'main' ? undefined : 'the base branch is not main',
    /^(feat|fix)\//.test(facts.headRefName)
      ? undefined
      : `${facts.headRefName} is not a feat/ or fix/ branch`,
    facts.behindBy === 0
      ? undefined
      : `the branch is ${facts.behindBy} commit(s) behind main: rebase it`,
  ].filter((failure) => failure !== undefined);
}

function checkFailures(checks: CheckResult[]): string[] {
  if (checks.length === 0) {
    return ['no CI check ran on the head commit'];
  }
  return checks
    .filter(({ conclusion }) => !PASSING_CONCLUSIONS.has(conclusion))
    .map(({ name, conclusion }) => `CI check ${name} is ${conclusion}`);
}

function fileFailures(file: ChangedFile): string[] {
  const { filename, status } = file;
  const added = addedLines(file);
  const migration = MIGRATIONS.test(filename);
  return [
    PROTECTED_PATHS.some((path) => path.test(filename))
      ? `${filename} holds project rules or tooling`
      : undefined,
    added.some((line) => SUPPRESSIONS.test(line))
      ? `${filename} adds a lint, type or test suppression`
      : undefined,
    migration && status !== 'added'
      ? `${filename} changes an existing migration`
      : undefined,
    migration && added.some((line) => DESTRUCTIVE_SQL.test(line))
      ? `${filename} adds a destructive migration`
      : undefined,
  ].filter((failure) => failure !== undefined);
}

function issueFailures(facts: PullRequestFacts): string[] {
  const [issue, ...others] = facts.closingIssues;
  if (issue === undefined || others.length > 0) {
    return ['the pull request must close exactly one issue'];
  }
  return issue.labels.includes('spec')
    ? []
    : [`issue #${issue.number} is not labelled spec`];
}

function specFailures(specs: PullRequestFacts['specs']): string[] {
  const [spec, ...others] = specs;
  if (spec === undefined || others.length > 0) {
    return ['the pull request must update exactly one spec'];
  }
  return [
    /^Statut : fait$/m.test(spec.content)
      ? undefined
      : `${spec.path} is not marked "Statut : fait"`,
    /^\s*- \[ \]/m.test(spec.content)
      ? `${spec.path} has an unproven criterion`
      : undefined,
  ].filter((failure) => failure !== undefined);
}

/** The reasons a pull request needs a person, whatever its serenity score. Empty means mergeable. */
export function gateFailures(facts: PullRequestFacts): string[] {
  return [
    ...pullRequestFailures(facts),
    ...checkFailures(facts.checks),
    ...issueFailures(facts),
    ...specFailures(facts.specs),
    ...facts.files.flatMap(fileFailures),
  ];
}

export interface DiffMeasures {
  changedLines: number;
  files: number;
  migrationsAdded: string[];
  packageFilesChanged: string[];
}

/** What the serenity rubric needs to know about the size and the reach of a diff. */
export function measureDiff(files: ChangedFile[]): DiffMeasures {
  const measured = files.filter(
    ({ filename }) => !UNMEASURED.some((path) => path.test(filename)),
  );
  return {
    changedLines: measured.reduce(
      (total, file) => total + file.additions + file.deletions,
      0,
    ),
    files: files.length,
    migrationsAdded: files
      .filter(({ filename }) => /^apps\/api\/drizzle\/.*\.sql$/.test(filename))
      .map(({ filename }) => filename),
    packageFilesChanged: files
      .filter(({ filename }) => /(^|\/)package\.json$/.test(filename))
      .map(({ filename }) => filename),
  };
}

export type MergeDecision =
  { outcome: 'merge' } | { outcome: 'handoff'; reasons: string[] };

/** Merges only when every gate passes and the serenity score reaches the threshold. */
export function decideMerge(failures: string[], score: number): MergeDecision {
  const reasons = [
    ...failures,
    Number.isInteger(score) && score >= SERENITY_THRESHOLD
      ? undefined
      : `serenity ${score} is below ${SERENITY_THRESHOLD}`,
  ].filter((reason) => reason !== undefined);
  return reasons.length === 0
    ? { outcome: 'merge' }
    : { outcome: 'handoff', reasons };
}
