---
name: check-spec
description: Check a House Atlas spec for product choices it leaves open, before anyone builds it. Lists every choice a user would see or another feature would depend on, asks the person, and writes the answers into the spec. Use at the end of writing a spec, when asked to check, validate or complete a spec, and by the build-feature orchestrator before it starts a worker.
---

# Check a spec

A spec is ready to build when an agent can build it without inventing anything a user will see. This skill finds what is still open, gets it settled by the person, and writes the answer into the spec.

It runs in two ways:

- **With the person**, in a session where they invoked it (often right after writing a spec): ask the questions directly and complete the spec.
- **Before a build**, started by the build-feature orchestrator: the person is not there. Ask on the GitHub issue and stop (see « Before a build »).

## 1. Read

Read the spec (`docs/product/specs/NNN-*.md`), `docs/product/vision.md`, the specs it depends on and the specs already `fait`, then the code and data it relies on: the tables of its `Données` section in `apps/api/src/db/schema.ts`, the pilot extract in `data/pilot` when a threshold or a bucket depends on real values, and the front and API code the feature will change.

## 2. List what is open

An open choice is anything the spec does not settle and the builder would have to decide, among:

- **What a user sees**: wording of a key fact, units, rounding, order, limits (how many items, which ones first), empty, missing, unknown or error cases, what is shown on a phone.
- **What a figure means**: which records count, buckets and thresholds (construction periods, label groups), deduplication, which record wins when there are several (the latest one, the latest one with a value…).
- **How it behaves**: URL format and parameter names, what survives a reload, how it interacts with features already built (selection, filters, panels, search), keyboard and focus.
- **What other features must agree with**: a convention another spec already set, or one the next specs will need. Reuse a convention a spec already settled and cite it, instead of asking again.

Two sweeps find what a reading misses, because the pilot extract hides them:

- **Missing values**: for each field the criteria show, find its column in `apps/api/src/db/schema.ts`. If it can be `NULL`, the spec must give its absence formula, even when no pilot row is empty.
- **Coded values**: for each coded field shown (a type, a category, a label), list every value of the source's nomenclature, not only those found in the pilot, and check that the spec says how each one is shown.

Choices a user never sees (file layout, internal names, query shape, component split) belong to the builder: leave them out.

For each choice, write the options you see and the one you recommend, with one line of why. Ground it in the data and the code you read, not in guesses.

Nothing open: say so in one line and stop.

## 3. With the person

Ask the questions directly, in French, a few at a time, recommended option first. Then write each answer into the spec where a builder will look for it. The sections of a spec are fixed (`pnpm product` checks them), so do not add one:

- A behaviour a user can observe becomes an **acceptance criterion** (`- [ ] …`), precise enough to be proven by a test or a verify recipe.
- A rule on the data (which records, buckets, thresholds) goes in **Données**.
- Something deliberately not built goes in **Hors périmètre**.

Keep the spec's tone: short sentences, in French. Once nothing is left open, add the line `Vérifiée : <AAAA-MM-JJ>` right under `Dépend de :` (or update it): the orchestrator then skips the check before building. Run `pnpm product` after editing it. Then show the person what changed in the spec.

If the person leaves a question open on purpose, write it in **Hors périmètre** or as a criterion that names the default, so a builder does not ask it again.

## Before a build

The person is not there and nothing has been built yet. Change no file. Write every question in **one** comment, in French, one numbered question per choice, each with its options and the one you recommend:

```bash
gh.exe issue comment <issue> --repo CGSeb/house-atlas --body-file <file>
```

```bash
gh.exe issue edit <issue> --repo CGSeb/house-atlas --remove-label agent:working --add-label agent:needs-spec --add-assignee @me
```

The person answers by completing the spec (they can run this skill with you to do it), then sets the issue back to `agent:ready`.

End with one line: `open: none`, or `open: <n> questions posted on #<issue>`.
