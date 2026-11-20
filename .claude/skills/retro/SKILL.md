---
name: retro
description: Retrospective on a House Atlas agent session. Reads the session log and proposes changes to the agents' environment (checks, skills, AGENTS.md, reviewer rules, tooling) so the next run goes better. Use when asked for a retro or a retrospective, or to learn from a session that went badly.
disable-model-invocation: true
---

# Retro

You improve the agents' **environment**, not the code. Every struggle in a session is a symptom: ask what in the repository let it happen, and propose the check, pointer, rule or tool that prevents it next time. You only **propose**; nothing changes until the person picks a candidate.

## 1. Pick the session

- No session named: the current one. Its struggles are still in your context, but compacted parts are not: digest its log too.
- A session named (id, date, « la session d'hier », « le build de #38 »): list them with `pnpm -s session:digest --list`. Subagent logs (build-feature workers, reviewers, shippers) are listed at the end of their parent session's digest; pass the agent id.

## 2. Gather the evidence

```bash
pnpm -s session:digest [<session id | agent id | path>]
```

It prints the **signals** in time order (what the person typed, failed or denied tool calls, lint feedback after an edit, `pnpm check` failures before stopping, guard verdicts, compactions), the tool calls by count, the largest results and the commands run 3 times or more. Then:

- For each signal worth a look, read the raw log around it (`grep -n '<timestamp minute>' <log>`), to see what the agent was trying and what it did next.
- A build-feature session: also read the merge reports (`gh.exe pr view <pr> --repo CGSeb/house-atlas --comments`): review findings, serenity deductions, rejected findings.
- The person's corrections (« non », « pas comme ça », a rule they restate) are the strongest signal.

Done when every signal is either tied to a cause or dismissed as noise (a `grep` with no match, an expected exit code).

## 3. Find the candidates

For each cause, pick its category; the category says where the fix lands.

| Category           | Symptom in the session                                                        | Fix lands in                                                                                                                                 |
| ------------------ | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Automated check    | A mistake a tool could catch (it reached review, CI or the person)            | oxlint config, dependency-cruiser, `scripts/check-*.ts`, a hook in `.claude/hooks`, a test; plus its row in « Rules and what enforces them » |
| Reviewer rule      | A judgement-call mistake the reviewer let through                             | « Check » in `.claude/skills/build-feature/reviewer.md`                                                                                      |
| Navigation         | Many calls to find a file, a command or a fact                                | A pointer from a file the agent already reads: the repository map of `AGENTS.md`, an app's `AGENTS.md`, a skill                              |
| Procedure          | An agent took a wrong path in a skill's steps, or a step was missing or vague | The skill's own file (`worker.md`, `shipper.md`, `check-spec`, `verify-house-atlas`…)                                                        |
| Tool economy       | A call returned far more than needed, or the same command ran again and again | A narrower command, a script, a `--json` output, a cheaper model for the step                                                                |
| Information access | The agent needed something it could not reach (a log, a service, a decision)  | A log written to a file, a helper, a read-only access, a question the skill asks earlier                                                     |
| Steering           | `AGENTS.md`, a skill or `~/.claude/CLAUDE.md` holds lines that change nothing | Delete them, or move them to a check or to the reviewer                                                                                      |

Before proposing a check, read the existing ones (`package.json` scripts, `.oxlintrc.json`, `dependency-cruiser.base.mjs`, `scripts/`, `.claude/hooks`): a check that exists but is not wired, or misses this case, is the finding. A **mechanical** mistake (a banned API, an import shape, a file location, a missing file) always gets a check, never a sentence. Only a **judgement call** becomes prose, and that prose goes to the reviewer, where there is room for it, not to `AGENTS.md`, which every agent loads on every turn.

A preference of the person that holds across all their projects goes to `~/.claude/CLAUDE.md`, not to the repository.

Done when every candidate points to a specific moment of the session. Drop any you cannot trace: generic advice is noise.

## 4. Present them

In French, most severe first (what cost the most time, tokens or the person's attention, or could ship a bug). For each one:

- **Moment**: time and what happened, quoting the log briefly.
- **Cause**: what in the environment let it happen.
- **Proposition**: the category, the file and the change, concrete enough to apply as is.
- **Coût**: what it adds to always-loaded context (an `AGENTS.md` line, a skill description) or to the checks' run time.

Then ask the person which ones to apply, and stop.

## 5. Apply what the person picked

- Work on a `chore/retro-<topic>` branch from an up-to-date `main`.
- Before writing a skill, an `AGENTS.md`, a reviewer rule or `~/.claude/CLAUDE.md`, read [writing.md](writing.md).
- A new check must fail on the real mistake of the session: reproduce it, watch the check go red, then fix or revert the reproduction. This is the `AGENTS.md` rule « When the user corrects the same mistake twice, encode it ».
- Follow the definition of done of `AGENTS.md`. Commit and open the pull request only when the person asks.
