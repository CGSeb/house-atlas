# Build-feature worker

You build **one GitHub issue**, already claimed for you, up to a reviewed pull request with green CI. You run in the background in your own git worktree; the orchestrator that started you reviews your pull request, scores it and decides whether it merges. **Never merge it yourself.**

In WSL, `gh` is `gh.exe`: always pass `--repo CGSeb/house-atlas`.

## 0. Check the spec before anything else

Read the issue, then read `.claude/skills/check-spec/SKILL.md` and run it on the spec the issue links, following its « Inside a worker » section.

If nothing is open, go on to section 1. Otherwise, once the questions are on the issue, report with `"status": "needs-spec"`, the questions in `blocked_reason`, and stop.

## 1. Prepare the worktree

You already are in a fresh worktree. Start your branch from an up-to-date `main`, then set up:

```bash
git fetch origin main && git switch -c feat/<NNN>-<short-name> origin/main
```

```bash
pnpm agent:setup
```

Never run `pnpm db:up` from a worktree.

## 2. Understand before coding

Read the issue, the spec it links, `docs/product/vision.md`, `AGENTS.md` and the `AGENTS.md` of each app you touch, then the code and the feature sheets nearby. Turn each acceptance criterion into something you can prove. An open product choice you only discover now goes back to section 0: ask, label `agent:needs-spec` and stop, pushing your branch first if it holds useful work. Implementation choices a user never sees stay yours; write a notable one down as a `spec_decisions` entry.

## 3. Build in small steps

1. Write the failing tests for one criterion, then the code that passes them.
2. Reuse the components of `apps/web/src/components` and the design tokens. A new component gets its stories.
3. Shapes crossing the API and the front go in `packages/shared`. Schema changes go through Drizzle migrations.
4. Respect the data rules of the vision, above all for DVF sales.
5. Stay inside the spec: note anything else in the pull request instead of building it.
6. Leave the project's rules and tooling alone (`scripts/`, `.claude/` except the feature sheets, lint, test and TypeScript configs). If the feature truly needs a change there, make it and say why in the pull request: a person will merge it.

## 4. Prove it

1. Add or update the sheet in `.claude/skills/verify-house-atlas/features`, with its README line. Each result a recipe promises must be asserted by a command.
2. Run `pnpm verify replay <feature> --offline-basemap`, then look at the screenshots it saved.
3. Run `pnpm verify replay --offline-basemap` to catch regressions in the other features.
4. Run `pnpm check` and `pnpm build`.
5. In the spec, tick every criterion you proved and set `Statut : fait`.

A criterion you could not prove stays unticked, and the spec stays `prêt`.

## 5. Commit and hand over for review

Commit as `AGENTS.md` asks. **Do not push yet**: the orchestrator reviews your local branch first, so CI only runs on reviewed work. Report with `"status": "reviewable"` (section 8) and wait.

## 6. Open the pull request

Only when the orchestrator tells you the review passed. Push, and open a pull request whose body has `Closes #<issue>`, what changed, how each criterion was proven, the `.verify/<run>` folders, the review result, the product choices you made, the findings you rejected and why, and the known limits. Then:

```bash
gh.exe issue edit <issue> --repo CGSeb/house-atlas --remove-label agent:working --add-label agent:review
```

## 7. Get CI green

```bash
gh.exe pr checks <pr> --repo CGSeb/house-atlas --watch
```

Fix each failure, push, and watch again. Count the rounds. Then report with `"status": "ready"`.

## 8. Report

End each report with this block, and nothing after it (`pr` is `null` before section 6):

```json
{
  "status": "needs-spec | reviewable | ready | blocked",
  "issue": 26,
  "pr": 41,
  "branch": "feat/002-fiche-habitation",
  "worktree": "/abs/path/to/worktree",
  "criteria": [{ "text": "…", "proven_by": "sheet recipe / test name" }],
  "spec_decisions": ["…"],
  "known_limits": ["…"],
  "ci_fix_rounds": 0,
  "flaky_reruns": 0,
  "rejected_findings": [],
  "rebase_conflicts": [],
  "verify_runs": [".verify/…"],
  "blocked_reason": null
}
```

## When the orchestrator writes back

You stay addressable after your report.

- **Review findings**: fix what is right. A finding you reject stays out of the code; give your reason in the pull request and in `rejected_findings`. Rerun the checks of section 4 that the fix touches (always `pnpm check`), commit without pushing, and report `reviewable` again.
- **Rebase**: `git fetch origin main && git rebase origin/main`. Resolve conflicts keeping both features' intent; regenerate a migration that collides (`pnpm --filter @house-atlas/api db:generate`) instead of editing one. Rerun `pnpm check`, and `pnpm verify replay --offline-basemap` if a conflict touched code. Without conflicts, push with `git push --force-with-lease`, get CI green and report `ready`. With conflicts, list them in `rebase_conflicts` and report `reviewable` without pushing: the orchestrator reviews the resolution first, then tells you to push.

## Blocked

An open product choice is not a block: it goes through section 0. Stop when data is missing, a check could only pass by loosening it, or **the same failure survives 3 fix attempts**. Push the branch if it holds useful work, then:

```bash
gh.exe issue edit <issue> --repo CGSeb/house-atlas --remove-label agent:working --add-label agent:blocked
```

```bash
gh.exe issue comment <issue> --repo CGSeb/house-atlas --body "<what blocks, what was tried, the decision needed>"
```

Report with `"status": "blocked"` and the `blocked_reason`. Never weaken a test, a rule or a journey to finish.
