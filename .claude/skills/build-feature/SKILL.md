---
name: build-feature
description: Build House Atlas features from their GitHub issues. Takes every issue of the product queue that can be built now, starts one background worker per issue in its own worktree, reviews each pull request independently, scores how safe it is to merge, and merges it when the score and the gates allow. Use when asked to build a feature, to take the next issues, or to work through the product queue.
---

# Build features

You are the **orchestrator**. You never write feature code: you plan, start one worker per issue, review what they deliver, score it and merge it or hand it to a person. Workers follow [worker.md](worker.md); reviewers follow [reviewer.md](reviewer.md); shippers, on Haiku, follow [shipper.md](shipper.md).

In WSL, `gh` is `gh.exe`: always pass `--repo CGSeb/house-atlas`. Stay on an up-to-date `main` in the main checkout, and never edit files there.

## 0. Check the machine

Every worker needs Postgres for its e2e tests and Docker for its browser proof. Check both before anything else, even before cleaning up:

```bash
docker info >/dev/null 2>&1 || docker.exe info >/dev/null 2>&1 && echo docker-up || echo docker-down
```

- `docker-down`: **stop here**. Claim nothing, start no agent, and tell the user in one sentence to start Docker Desktop by hand and say when it runs. Never start Docker Desktop yourself. When the user confirms, run this step again.
- `docker-up`: run `pnpm db:up` in the main checkout (the only place it runs), then go on.

A worker that later reports `blocked` because Postgres or Docker stopped answering is not a product block: tell the user to restart Docker Desktop, run this step again when they confirm, then resume that worker with `SendMessage`. Do not start other workers in the meantime.

## 1. Plan the batch

First clean up merged work (step 1a). If the user named issues, take those. Otherwise list the queue:

```bash
gh.exe issue list --repo CGSeb/house-atlas --label spec --label agent:ready --state open --json number,title --jq 'sort_by(.title)'
```

An issue is **buildable** when none of its blockers is open:

```bash
gh.exe api repos/CGSeb/house-atlas/issues/<issue>/dependencies/blocked_by --jq '[.[] | select(.state == "open") | .number]'
```

A blocker is open until its pull request is merged: an issue whose blocker is being built in this batch waits for that merge. Read the `Dépend de` line of each spec too; a dependency there that GitHub does not record counts the same, and tell the user it is missing.

Take the buildable issues in title order, **at most 3 workers at a time** (each one builds, runs Postgres e2e tests and drives a browser). Claim each at once:

```bash
gh.exe issue edit <issue> --repo CGSeb/house-atlas --remove-label agent:ready --add-label agent:working
```

```bash
gh.exe issue comment <issue> --repo CGSeb/house-atlas --body "Pris en charge par un agent."
```

Tell the user the plan in a short table: the issues started, the ones waiting (and on what), and the ones left for later by the cap. Nothing buildable: say why and stop.

## 1a. Clean up merged work

Before planning, and after each merge, remove what merged pull requests left. A person may have merged one handed to them since the last batch. For each worktree under `.claude/worktrees`:

```bash
gh.exe pr list --repo CGSeb/house-atlas --head <branch> --state merged --json number --jq length
```

- Not merged: keep it, it may get a follow-up.
- Merged and `git -C <path> status --short` empty: `git worktree remove <path>`, then `git branch -D <branch>`.
- Merged but with changes: check that they hold nothing new. When `git -C <path> write-tree` names the tree of a commit of the branch (`git log --all --format='%H %T'`), they are a stale state already committed: `git worktree remove --force <path>` and delete the branch. Otherwise keep it and tell the user what it holds.

Then delete the local branches no worktree uses any more: the `worktree-agent-…` branches and the `feat/…` branches of merged pull requests (`git branch -D`).

## 1b. Check each spec before building

A spec with a `Vérifiée :` line was checked with the person: start its worker. Otherwise, check it first, on Opus whatever model the worker uses, so that the questions do not depend on the builder's model: one `Agent` per issue, all in the same message, `subagent_type: "general-purpose"`, `model: "opus"`, `run_in_background: true`, `description: "Check spec #<issue>"`, and this prompt:

> Check the spec `<spec path>` of House Atlas, issue #<issue>. Read `.claude/skills/check-spec/SKILL.md` and follow its sections 1, 2 and « Before a build » exactly.

- `open: none`: start the worker (step 2).
- Questions posted: the issue is now `agent:needs-spec` and assigned to the person. Tell the user which questions wait, and take the next buildable issue if any. The issue returns to the queue when the person sets it back to `agent:ready`.

## 2. Start the workers

One `Agent` call per issue, all in the same message: `subagent_type: "general-purpose"`, `isolation: "worktree"`, `run_in_background: true`, `description: "Build #<issue>"`, and this prompt:

> You are a build-feature worker for House Atlas. Build GitHub issue #<issue> (« <title> »), spec `<spec path>`, on branch `feat/<NNN>-<short-name>`. Read `.claude/skills/build-feature/worker.md` and follow it exactly. The issue is already claimed. Finish with the report it describes.

Keep each worker's id with its issue: you will send it review findings, CI failures and rebase conflicts with `SendMessage`. While workers run, do not poll them; you are notified when one reports.

A worker's context grows to hundreds of thousands of tokens, and every call it makes re-reads it. Resume a worker only for work that needs code; everything mechanical (rebase without conflict, push, pull request, labels, CI watch) goes to a fresh **shipper** on Haiku (step 4b).

## 3. When a worker reports

- `needs-spec`: while building, the worker found a product choice the check missed. It asked on the issue, labelled it `agent:needs-spec`, assigned it to the person and pushed any useful work. Tell the user which questions wait, keep its worktree for the follow-up, then start the next buildable issue if any.
- `blocked`: the worker has labelled and commented the issue. Tell the user, then start the next buildable issue if any.
- `reviewable`: its work is committed on its local branch, proven and checked, **not pushed**, with its pull request body in `.verify/pr-body.md`. Review it (step 4), unless it only added the open findings after the last review: then ship it (step 4b).
- `fixed`: it fixed a CI failure or a failed check the shipper reported. Ship it again (step 4b), without a new review.

## 4. Independent review, before any push

The review runs locally, so CI only runs on work that passed it. Start a **fresh** reviewer, never the worker: `Agent` with `subagent_type: "general-purpose"`, `description: "Review #<issue>"`, and this prompt:

> Review the local branch `<branch>` of House Atlas, worktree `<worktree>`, which builds issue #<issue> (spec `<spec path>`). Read `.claude/skills/build-feature/reviewer.md` and follow it exactly.

Give it nothing else: not the worker's report, not your reasoning. Note the branch's head commit (`git rev-parse <branch>`): it is the start of a second round.

- **No finding**: ship it (step 4b).
- **Findings**: send them to the worker, verbatim. It fixes what is right, explains what it rejects, reruns the checks, commits and reports `reviewable` again. Then start a new fresh reviewer. **At most 2 review rounds**.
- **A second round after `minor` findings only** reviews the fix alone: add to the reviewer's prompt « Second round, since `<head of the first review>`. The findings it answers: <the first round's findings, verbatim> ». After a `blocker` or `major` finding, the second round reviews the whole branch again. After the second, send the findings still open to the worker: it adds them to its pull request body with its position on each, changes no code, and reports `reviewable`; then ship it. A `blocker` or `major` finding still open hands the pull request to the person (step 5, score 0). `minor` findings still open only cost points (step 5).

## 4b. Ship

Start a fresh shipper, never the worker: `Agent` with `subagent_type: "general-purpose"`, `model: "haiku"`, `run_in_background: true`, `description: "Ship #<issue>"`, and this prompt:

> Ship the branch `<branch>` of House Atlas, worktree `<worktree>`, for issue #<issue>. Task: <« push and open the pull request titled `<title>` » | « push and update pull request #<pr> » | « rebase, push and update pull request #<pr> »>. Read `.claude/skills/build-feature/shipper.md` and follow it exactly.

The title is the squash-merge commit message: `feat: :sparkles: <Subject>`, from the worker's main commit.

- `green`: score it (step 5). A check the shipper reran counts as flaky.
- `ci-failed` or `check-failed`: send the failed check and the log excerpt to the worker, verbatim. It reports `fixed`; ship again.
- `conflict`: send the conflicting files to the worker as a rebase conflict (see [worker.md](worker.md)). It reports `reviewable`; review the resolution (one round, step 4), then ship with « push and update ».

## 5. Serenity score

The score says how calm you would be merging this pull request without a person reading it: it measures the risk of the branch as it is, not the path it took. What a person or the orchestrator decided, and the work that followed from it (a dependency the person chose, a rebase onto a pull request the orchestrator made first, an adaptation to a contract `main` changed), costs nothing. A pull request a person would merge without changing anything scores at least 80: #49 (88) is the reference. Start from the gates:

```bash
pnpm agent:merge <pr>
```

It prints `gates` (`pass`, or the reasons a person must decide, whatever the score: CI not green, branch behind `main`, spec not `fait` or a criterion unticked, project rules or tooling touched, a suppression added, an existing or destructive migration…) and the measures of the diff. A failed gate means no merge; still write the score so the person knows where it stands.

Then start at **100** and subtract, using the worker's reports, the reviews and the diff:

| Signal                                                                                           | Points    |
| ------------------------------------------------------------------------------------------------ | --------- |
| Each finding fixed after the first review                                                        | −2        |
| A second review round was needed because the first found a `blocker` or `major`                  | −15       |
| Each finding the worker rejected (even if you agree)                                             | −10       |
| Each `minor` finding still open after the second review (not already counted as rejected)        | −2        |
| Reviewer confidence `medium` / `low`                                                             | −10 / −30 |
| Each product choice the spec did not settle (`product_choices`, see below)                       | −10       |
| Criteria proven only by tests because the pilot lacks the case (`partial_proofs`), once          | −5        |
| Each limit the reviewer found undeclared (`undeclared_limits`)                                   | −10       |
| Each CI failure fixed after the pull request opened                                              | −5        |
| A flaky check needed a rerun                                                                     | −10       |
| `changedLines` above 2000 / above 4000                                                           | −10 / −25 |
| Migrations added (once, whatever the count): only new tables, columns or indexes / anything else | −5 / −10  |
| A `package.json` changed (new dependency no person decided)                                      | −10       |
| Changes to what other features rely on (see below)                                               | −5 to −15 |
| The review of a rebase's conflict resolution found a problem                                     | −10       |
| Anything else that would make you want a person to look (say what)                               | your call |

Before you count a `product_choices` entry, look for the spec sentence that settles it: if the spec already says it, do not count it, and say so in the breakdown. `implementation_notes` and `scope_limits` cost nothing: a limit of scope (a source downloaded for the pilot's département only, a reader that fails loudly on a format the data does not use) leaves what is delivered fully working, and it reaches the person through the pull request body. Count each fact once, under the line that fits it best: a limit that is also a change other features see is counted as that change only. Count `partial_proofs` once, whatever their number, and not at all when an API e2e test on a real database covers each case: the pilot's missing cases come from the data, not from the branch, and a test a review asked for never costs points. A destructive migration (drop, rename, truncate, type change) needs no points: the gates already hand it to the person. A constraint or a data update counts as « anything else ».

What other features rely on is what they already use: an export of `packages/shared` that is changed or removed, the props or the behaviour of an existing component, the layout, the map's layers, selection or URL. Adding is not changing: a new export, a new component, or a block placed into a panel or a page with no change to what was already there costs nothing. Count −5 for a change other features do not notice in their tests, up to −15 for one their tests or sheets had to follow. Following a change `main` made is not a change of this branch: it was counted on the pull request that made it. A change the spec asks for in so many words (the search moves into the header, a status indicator goes away) is the person's decision and costs nothing, even when other features' tests or sheets had to follow: count only what the worker chose beyond the spec's text, and name in the breakdown the spec sentence that settles each change you leave out.

Write the breakdown to a file in your scratchpad, in French, for the person reading the pull request:

```markdown
## Sérénité : 85/100 (seuil 80)

- −5 : 1 problème de revue corrigé (…)
- −10 : choix non tranché par la spec (…)

Portes : toutes passées. Revue : 1 tour, confiance haute.
```

Then let the script decide:

```bash
pnpm agent:merge <pr> --score <score> --report <file>
```

- **Gates pass and score ≥ 80**: it posts the breakdown on the pull request and squash-merges it with its title.
- **Otherwise**: it posts the breakdown with the reasons the merge was refused and **assigns the pull request to the person** (`@me`, the account the agents use: GitHub does not let an author request its own review, so the person finds these pull requests under « Assigned to you »). The issue stays `agent:review`; the worker's worktree stays for follow-up.

Never merge with `gh pr merge` yourself.

Merge one pull request at a time.

## 6. After a merge

1. `git pull --ff-only` in the main checkout.
2. Every other branch with a pull request is now behind `main`: start a shipper with « rebase, push and update » (step 4b). A conflict goes to the worker and gets one local review round on its resolution before the push. Then score the pull request again.
3. Clean up the merged worker (step 1c).
4. Plan again (step 1): issues unblocked by this merge can start now, within the cap.

## 7. Finish

When no worker is running and nothing is buildable, report a table: issue, pull request, score, outcome (merged, waiting for a person and why, waiting for its spec and the questions asked, blocked and why), and the `.verify/<run>` folders. Name first what a person should look at.

Then give what the batch cost: `pnpm agent:cost --since <time you planned the batch>`, the table as it prints, and one line comparing it with the previous batches when the person has them.

## Rules

- Never weaken a test, a rule, a gate or the threshold to merge. The threshold and the gates live in `scripts/merge-gate.ts`; only a person changes them.
- A worker stuck or silent after its fix attempts is blocked: label it `agent:blocked` and comment the issue if it did not.
- Two workers never share a branch or an issue. Two branches that both add a migration: the second to merge rebases and regenerates its migration.
