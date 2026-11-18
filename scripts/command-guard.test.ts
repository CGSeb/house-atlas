import { describe, expect, it } from 'vitest';
import { evaluateCommand, evaluateEdit } from './command-guard.ts';

const ROOT = '/repo';
const onBranch = { branch: 'feat/x', root: ROOT };
const onMain = { branch: 'main', root: ROOT };

const decision = (command: string, context = onBranch): string | undefined =>
  evaluateCommand(command, context)?.decision;

describe('evaluateCommand', () => {
  it.each([
    'git push origin main',
    'git push origin HEAD:main',
    'git push origin feat/x:refs/heads/main',
    'git status && git push origin main',
    'bash -c "git push origin main"',
    'git push --force origin feat/x',
    'git push -f',
    'git push origin +feat/x',
    'git commit --no-verify -m "x"',
    'git commit -nm "x"',
    'git push --no-verify',
    'git -c core.hooksPath=/dev/null commit -m "x"',
    'LEFTHOOK=0 git commit -m "x"',
    'cat .env',
    'grep PASSWORD ./apps/web/.env.local',
    'node script.js < .env',
    'source .env',
  ])('denies %s', (command) => {
    expect(decision(command)).toBe('deny');
  });

  it('denies a plain push from main', () => {
    expect(decision('git push', onMain)).toBe('deny');
    expect(decision('git push origin HEAD', onMain)).toBe('deny');
  });

  it.each([
    'gh pr merge 18 --rebase',
    'gh.exe pr merge 18 --squash',
    'sed -i s/a/b/ .oxlintrc.json',
    'echo x > turbo.json',
    'rm /repo/.github/workflows/ci.yml',
    'tee scripts/check-structure.ts',
  ])('asks for %s', (command) => {
    expect(decision(command)).toBe('ask');
  });

  it.each([
    'git push -u origin feat/x',
    'git push --force-with-lease origin feat/x',
    'git commit -m "docs: never git push origin main; cat .env"',
    'cat .env.example',
    'cp .env.example .env',
    'sed -n 1,5p turbo.json',
    'cat turbo.json',
    'echo x > notes.txt',
    'pnpm check 2>/dev/null',
    'gh pr view 18',
  ])('allows %s', (command) => {
    expect(decision(command)).toBeUndefined();
  });

  it('treats a heredoc body as data and still reads what follows it', () => {
    const body = "git commit -F - <<'EOF'\ngit push origin main\nEOF";
    expect(decision(body)).toBeUndefined();
    expect(decision(`${body}\ngit push origin main`)).toBe('deny');
  });

  it('prefers a denial over a question', () => {
    expect(decision('echo x > turbo.json; git push origin main')).toBe('deny');
  });
});

describe('evaluateEdit', () => {
  it.each([
    '/repo/.oxlintrc.json',
    '/repo/apps/api/.oxlintrc.json',
    '/repo/apps/web/.dependency-cruiser.mjs',
    '/repo/dependency-cruiser.base.mjs',
    '/repo/apps/web/tsconfig.json',
    '/repo/.claude/hooks/before-stop.ts',
    '/repo/.github/workflows/ci.yml',
  ])('asks before editing %s', (path) => {
    expect(evaluateEdit(path, ROOT)?.decision).toBe('ask');
  });

  it('leaves product code alone', () => {
    expect(
      evaluateEdit('/repo/apps/web/src/app/page.tsx', ROOT),
    ).toBeUndefined();
  });
});
