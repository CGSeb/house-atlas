---
name: build-feature
description: Build the next House Atlas feature from its GitHub issue, in an isolated worktree, up to a verified, independently reviewed pull request with green CI. Use when asked to build a feature, to take the next issue, or to work through the product queue. A person merges the result.
---

# Build a feature

One run takes **one GitHub issue** from the product queue to a pull request a person can merge. The issue says what to do next and links the spec that details it. Several runs can work in parallel, up to 3, each in its own worktree. **Never merge the pull request.**

In WSL, `gh` is `gh.exe`: always pass `--repo CGSeb/house-atlas`.

## 1. Take an issue

If the user named an issue, take it when it has no open blocker. Otherwise list the queue, in the order of the numbers in the titles:

```bash
gh.exe issue list --repo CGSeb/house-atlas --label spec --label agent:ready --state open --json number,title --jq 'sort_by(.title)'
```

Take the first issue with no open blocker:

```bash
gh.exe api repos/CGSeb/house-atlas/issues/<issue>/dependencies/blocked_by --jq '[.[] | select(.state == "open") | .number]'
```

Claim it at once, then read the issue again: if another agent commented first, take the next one.

```bash
gh.exe issue edit <issue> --repo CGSeb/house-atlas --remove-label agent:ready --add-label agent:working
```

```bash
gh.exe issue comment <issue> --repo CGSeb/house-atlas --body "Pris en charge par un agent."
```

Nothing available: report it and stop.

## 2. Prepare the worktree

Work from an up-to-date `origin/main`, on `feat/<NNN>-<short-name>`, in a new worktree (`EnterWorktree` when available, otherwise `git worktree add`). Then run `pnpm agent:setup`. Never run `pnpm db:up` from a worktree.

## 3. Understand before coding

Read the issue, the spec it links, `docs/product/vision.md`, `AGENTS.md` and the `AGENTS.md` of each app you touch, then the code and the feature sheets nearby. Turn each acceptance criterion into something you can prove. If a criterion needs a product decision the spec does not settle, go to **Stop and ask**.

## 4. Build in small steps

1. Write the failing tests for one criterion, then the code that passes them.
2. Reuse the components of `apps/web/src/components` and the design tokens. A new component gets its stories.
3. Shapes crossing the API and the front go in `packages/shared`. Schema changes go through Drizzle migrations.
4. Respect the data rules of the vision, above all for DVF sales.
5. Stay inside the spec: note anything else in the pull request instead of building it.

## 5. Prove it

1. Add or update the sheet in `.claude/skills/verify-house-atlas/features`, with its README line. Each result a recipe promises must be asserted by a command.
2. Run `pnpm verify replay <feature> --offline-basemap`, then look at the screenshots it saved.
3. Run `pnpm verify replay --offline-basemap` to catch regressions in the other features.
4. Run `pnpm check` and `pnpm build`.
5. In the spec, tick every criterion you proved and set `Statut : fait`.

A criterion you could not prove stays unticked, and the spec stays `prêt`.

## 6. Independent review

Commit as `AGENTS.md` asks, without pushing. Start a **fresh** sub-agent that receives only the worktree path, the branch name and the spec path, not your reasoning. Ask it to read the diff against `origin/main`, check each criterion and the vision's data rules, try to find bugs, and report only verified problems with `file:line`, without changing anything. Fix what is right, commit, and rerun the affected checks. At most 2 review rounds.

**No pull request before the review has passed.** A verified problem still open after 2 rounds goes to **Stop and ask**. A finding you reject stays out of the code, and your reason goes in the pull request.

## 7. Open the pull request

Run `pnpm check` and `pnpm build` again if the review changed anything. Push, and open a pull request whose body has `Closes #<issue>`, what changed, how each criterion was proven, the `.verify/<run>` folders, the review result and the known limits. Then:

```bash
gh.exe issue edit <issue> --repo CGSeb/house-atlas --remove-label agent:working --add-label agent:review
```

## 8. Get CI green

Turn on Auto-fix if `set_monitor` is available. Otherwise watch the checks in the background, without blocking the user, and fix failures:

```bash
gh.exe pr checks <pr> --repo CGSeb/house-atlas --watch
```

Finish with the pull request link, the CI result, the proof folders and what a person should look at first.

## Stop and ask

Stop when the spec needs a product decision, data is missing, a check could only pass by loosening it, or **the same failure survives 3 fix attempts**. Push the branch if it holds useful work, then:

```bash
gh.exe issue edit <issue> --repo CGSeb/house-atlas --remove-label agent:working --add-label agent:blocked
```

```bash
gh.exe issue comment <issue> --repo CGSeb/house-atlas --body "<what blocks, what was tried, the decision needed>"
```

Never weaken a test, a rule or a journey to finish.

## Working in parallel

Each agent owns its branch and its issue. If two branches add a migration, the second rebases on `main`, regenerates its migration and pushes with `--force-with-lease`.
