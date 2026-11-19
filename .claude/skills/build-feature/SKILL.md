---
name: build-feature
description: Build House Atlas features from their GitHub issues. Takes every issue of the product queue that can be built now, starts one background worker per issue in its own worktree, reviews each pull request independently, scores how safe it is to merge, and merges it when the score and the gates allow. Use when asked to build a feature, to take the next issues, or to work through the product queue.
---

# Build features

You are the **orchestrator**. You never write feature code: you plan, start one worker per issue, review what they deliver, score it and merge it or hand it to a person. Workers follow [worker.md](worker.md); reviewers follow [reviewer.md](reviewer.md).

In WSL, `gh` is `gh.exe`: always pass `--repo CGSeb/house-atlas`. Stay on an up-to-date `main` in the main checkout, and never edit files there.

## 1. Plan the batch

If the user named issues, take those. Otherwise list the queue:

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

## 2. Start the workers

One `Agent` call per issue, all in the same message: `subagent_type: "general-purpose"`, `isolation: "worktree"`, `run_in_background: true`, `description: "Build #<issue>"`, and this prompt:

> You are a build-feature worker for House Atlas. Build GitHub issue #<issue> (« <title> »), spec `<spec path>`, on branch `feat/<NNN>-<short-name>`. Read `.claude/skills/build-feature/worker.md` and follow it exactly. The issue is already claimed. Finish with the report it describes.

Keep each worker's id with its issue: you will send it review findings and rebase requests with `SendMessage`. While workers run, do not poll them; you are notified when one reports.

## 3. When a worker reports

- `needs-spec`: the spec leaves product choices open. The worker has asked its questions on the issue, labelled it `agent:needs-spec` and assigned it to the person; it wrote no code. Tell the user which questions wait, remove its worktree, then start the next buildable issue if any. The issue returns to the queue when the person sets it back to `agent:ready`.
- `blocked`: the worker has labelled and commented the issue. Tell the user, then start the next buildable issue if any.
- `reviewable`: its work is committed on its local branch, proven and checked, **not pushed**. Review it (step 4).
- `ready`: its pull request is open with green CI. Score it (step 5).

## 4. Independent review, before any push

The review runs locally, so CI only runs on work that passed it. Start a **fresh** reviewer, never the worker: `Agent` with `subagent_type: "general-purpose"`, `description: "Review #<issue>"`, and this prompt:

> Review the local branch `<branch>` of House Atlas, worktree `<worktree>`, which builds issue #<issue> (spec `<spec path>`). Read `.claude/skills/build-feature/reviewer.md` and follow it exactly.

Give it nothing else: not the worker's report, not your reasoning.

- **No finding**: tell the worker with `SendMessage` to open its pull request (see [worker.md](worker.md), « Open the pull request »). It reports `ready` once CI is green.
- **Findings**: send them to the worker, verbatim. It fixes what is right, explains what it rejects, reruns the checks, commits and reports `reviewable` again. Then start a new fresh reviewer. **At most 2 review rounds**. After the second, the worker opens the pull request anyway and lists every finding still open in its body, with its position on each. A `blocker` or `major` finding still open hands the pull request to the person (step 5, score 0). `minor` findings still open only cost points (step 5).

## 5. Serenity score

The score says how calm you would be merging this pull request without a person reading it. Start from the gates:

```bash
pnpm agent:merge <pr>
```

It prints `gates` (`pass`, or the reasons a person must decide, whatever the score: CI not green, branch behind `main`, spec not `fait` or a criterion unticked, project rules or tooling touched, a suppression added, an existing or destructive migration…) and the measures of the diff. A failed gate means no merge; still write the score so the person knows where it stands.

Then start at **100** and subtract, using the worker's reports, the reviews and the diff:

| Signal                                                                                                | Points    |
| ----------------------------------------------------------------------------------------------------- | --------- |
| Each finding fixed after the first review                                                             | −2        |
| A second review round was needed                                                                      | −15       |
| Each finding the worker rejected (even if you agree)                                                  | −10       |
| Each `minor` finding still open after the second review (not already counted as rejected)             | −2        |
| Reviewer confidence `medium` / `low`                                                                  | −10 / −30 |
| Each product choice the spec did not settle (`spec_decisions`)                                        | −10       |
| Each known limit or criterion proven only partly                                                      | −5        |
| Each CI failure fixed after the pull request opened                                                   | −5        |
| A flaky check needed a rerun                                                                          | −10       |
| `changedLines` above 2000 / above 4000                                                                | −10 / −25 |
| A migration added                                                                                     | −10       |
| A `package.json` changed (new dependency)                                                             | −10       |
| Changes to code other features rely on (`packages/shared` exports, `src/components`, layout, the map) | −5 to −15 |
| Rebased on top of another merge with conflicts to resolve                                             | −10       |
| Anything else that would make you want a person to look (say what)                                    | your call |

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
2. Every other worker branch is now behind `main`: send its worker a rebase request (see [worker.md](worker.md), « Rebase »). A rebase with conflicts gets one new local review round on the conflict resolution before the push. Then score the pull request again.
3. Remove the merged worker's worktree with `git worktree remove <path>` and delete its local branch.
4. Plan again (step 1): issues unblocked by this merge can start now, within the cap.

## 7. Finish

When no worker is running and nothing is buildable, report a table: issue, pull request, score, outcome (merged, waiting for a person and why, waiting for its spec and the questions asked, blocked and why), and the `.verify/<run>` folders. Name first what a person should look at.

## Rules

- Never weaken a test, a rule, a gate or the threshold to merge. The threshold and the gates live in `scripts/merge-gate.ts`; only a person changes them.
- A worker stuck or silent after its fix attempts is blocked: label it `agent:blocked` and comment the issue if it did not.
- Two workers never share a branch or an issue. Two branches that both add a migration: the second to merge rebases and regenerates its migration.
