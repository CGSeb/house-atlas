import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { z } from 'zod';
import {
  type ChangedFile,
  type CheckResult,
  type PullRequestFacts,
  SERENITY_THRESHOLD,
  decideMerge,
  gateFailures,
  measureDiff,
} from './merge-gate.ts';

const pullRequestSchema = z.object({
  title: z.string(),
  state: z.string(),
  isDraft: z.boolean(),
  baseRefName: z.string(),
  headRefName: z.string(),
  headRefOid: z.string(),
  closingIssuesReferences: z.array(z.object({ number: z.number() })),
  statusCheckRollup: z.array(
    z.union([
      z.object({
        name: z.string(),
        status: z.string(),
        conclusion: z.string().nullable(),
      }),
      z.object({ context: z.string(), state: z.string() }),
    ]),
  ),
});

const fileSchema = z.object({
  filename: z.string(),
  status: z.string(),
  additions: z.number(),
  deletions: z.number(),
  patch: z.string().optional(),
});

const labelsSchema = z.object({
  labels: z.array(z.object({ name: z.string() })),
});

function fail(message: string): never {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

function run(program: string, args: string[]): string {
  const result = spawnSync(program, args, {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error !== undefined || result.status !== 0) {
    fail(
      `${program} ${args.slice(0, 3).join(' ')} failed: ${result.stderr || String(result.error)}`,
    );
  }
  return result.stdout;
}

/** In WSL, the GitHub CLI is the Windows `gh.exe`. */
const GH = spawnSync('gh', ['--version']).error === undefined ? 'gh' : 'gh.exe';

function repository(): string {
  const url = run('git', ['remote', 'get-url', 'origin']).trim();
  const match = /github\.com[:/](.+?)(\.git)?$/.exec(url);
  return match?.[1] ?? fail(`origin is not a GitHub remote: ${url}`);
}

function toCheck(
  entry: z.infer<typeof pullRequestSchema>['statusCheckRollup'][number],
): CheckResult {
  if ('context' in entry) {
    return { name: entry.context, conclusion: entry.state };
  }
  const conclusion =
    entry.status === 'COMPLETED' ? (entry.conclusion ?? 'PENDING') : 'PENDING';
  return { name: entry.name, conclusion };
}

function changedFiles(repo: string, pr: string): ChangedFile[] {
  return run(GH, [
    'api',
    '--paginate',
    `repos/${repo}/pulls/${pr}/files?per_page=100`,
    '--jq',
    '.[]',
  ])
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => fileSchema.parse(JSON.parse(line)));
}

function issueLabels(repo: string, issue: number): string[] {
  const output = run(GH, [
    'issue',
    'view',
    String(issue),
    '--repo',
    repo,
    '--json',
    'labels',
  ]);
  return labelsSchema.parse(JSON.parse(output)).labels.map(({ name }) => name);
}

function readFacts(repo: string, pr: string) {
  const fields =
    'title,state,isDraft,baseRefName,headRefName,headRefOid,closingIssuesReferences,statusCheckRollup';
  const view = pullRequestSchema.parse(
    JSON.parse(run(GH, ['pr', 'view', pr, '--repo', repo, '--json', fields])),
  );
  const files = changedFiles(repo, pr);
  const compare = `repos/${repo}/compare/${view.baseRefName}...${view.headRefOid}`;
  const facts: PullRequestFacts = {
    ...view,
    checks: view.statusCheckRollup.map(toCheck),
    behindBy: Number(run(GH, ['api', compare, '--jq', '.behind_by']).trim()),
    files,
    closingIssues: view.closingIssuesReferences.map(({ number }) => ({
      number,
      labels: issueLabels(repo, number),
    })),
    specs: files
      .filter(({ filename, status }) => {
        return (
          status !== 'removed' && filename.startsWith('docs/product/specs/')
        );
      })
      .map(({ filename }) => ({
        path: filename,
        content: run(GH, [
          'api',
          `repos/${repo}/contents/${filename}?ref=${view.headRefOid}`,
          '-H',
          'Accept: application/vnd.github.raw',
        ]),
      })),
  };
  return { title: view.title, facts };
}

function decide(repo: string, pr: string, score: number, report: string): void {
  const { title, facts } = readFacts(repo, pr);
  const failures = gateFailures(facts);
  process.stdout.write(
    `${JSON.stringify({ gates: failures.length === 0 ? 'pass' : failures, threshold: SERENITY_THRESHOLD, ...measureDiff(facts.files) }, null, 2)}\n`,
  );
  if (Number.isNaN(score)) {
    return;
  }
  const decision = decideMerge(failures, score);
  const gh = (...args: string[]): string =>
    run(GH, [...args.slice(0, 2), pr, '--repo', repo, ...args.slice(2)]);
  if (decision.outcome === 'merge') {
    gh('pr', 'comment', '--body', report);
    gh('pr', 'merge', '--squash', '--delete-branch', '--subject', title);
    process.stdout.write(`merged #${pr}\n`);
    return;
  }
  const reasons = decision.reasons.map((reason) => `- ${reason}`).join('\n');
  const handoff = `${report}\n\n**Revue manuelle demandée.** Le merge automatique est refusé :\n\n${reasons}\n`;
  gh('pr', 'comment', '--body', handoff);
  gh('pr', 'edit', '--add-assignee', '@me');
  process.stdout.write(`handed #${pr} to a person:\n${reasons}\n`);
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { score: { type: 'string' }, report: { type: 'string' } },
});
const [pr] = positionals;
if (pr === undefined || !/^\d+$/.test(pr)) {
  fail('usage: pnpm agent:merge <pr> [--score <0-100> --report <file.md>]');
}
if (values.score !== undefined && values.report === undefined) {
  fail('--score needs --report <file.md> to explain it');
}
decide(
  repository(),
  pr,
  Number(values.score ?? Number.NaN),
  values.report === undefined ? '' : readFileSync(values.report, 'utf8'),
);
