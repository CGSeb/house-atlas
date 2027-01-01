# Factory notes

What agents must know about this repository that `docs/agents/factory.yml` cannot say in one value. The factorydeck skills read each section below by its heading; keep the headings, and write « None. » under one with nothing to say.

## Checks

- **Postgres first.** The API e2e tests need the PostGIS of `DATABASE_URL` (`pnpm -s db:ping` tells whether it answers). Never start Docker Desktop yourself; when Docker or Postgres stops answering, stop at once and report `services-down`.
- **Test stack**: on a runner, `compose.test.yaml` starts PostGIS alone with the test credentials `house_atlas`; the e2e tests create and migrate their own database next to it. The local stack stays `docker-compose.yml` (`pnpm db:up`, with Martin tiles).
- **Prepare a worktree** with `pnpm agent:setup`: it links the main checkout's `.env`, installs dependencies and checks that Postgres answers. Never run `pnpm db:up` from a worktree: Docker Compose names its project after the folder, and a second stack would collide on the ports.
- **WSL**: Node and pnpm live in `~/.local/bin`; prefix commands with `export PATH="$HOME/.local/bin:$PATH"`.
- **Narrow checks while building**: one test file (`pnpm --filter @house-atlas/web exec vitest run <file>`). **Once, at the end**: `pnpm check` and `pnpm build`. A formatting failure is fixed by `pnpm fix`.
- **Proofs are tests.** Prove each criterion with a front test (what the user sees, error states with a failing `fetch` stub) or an API e2e test on a real database (the figures), and what goes through the real map with `pnpm test:browser`. The `verify-house-atlas` skill stays available to look at a change in the real app.
- **Browser tests**: a change to the map, its page, its panel or the tiles ends with `pnpm test:browser`, which `pnpm check` does not run. It checks Docker and the Postgres of `DATABASE_URL` first, launches the app once (pilot data, production build, Martin tiles, an offline base map, Chromium in Docker), runs the suite of `tests/browser`, and removes everything it started, even after a failure or a Ctrl+C. A failed test leaves its trace and screenshot in `tests/browser/test-results/`. A case enters the suite only for what goes through the real map; the rest is a front test or an API e2e test.
- **Pilot data**: a figure is proven by the API e2e test that computes it, on the rows that test inserts; the joins of the pilot (`data/pilot`) are proven by `pnpm data:validate`. A case the pilot lacks costs nothing when an API e2e test on a real database covers it.
- **A new data source** extracts alone: `pnpm data:extract <source id>` downloads only it and leaves the other tables of `data/pilot` and their dates as they are. Never rerun the full extract.
- **Migrations**: a migration that collides in a rebase is regenerated with `pnpm --filter @house-atlas/api db:generate`, never edited. Migrations live in `apps/api/drizzle/`.
- **Specs**: `check-spec` reads the tables of the spec's « Données » in `apps/api/src/db/schema.ts`, and `data/pilot` when a threshold or a bucket depends on real values. A column that can be `NULL` needs its absence formula in the spec even when no pilot row is empty; a coded field lists the source's whole nomenclature, not only the pilot's values. The sections of a spec are fixed (`specs.format`); a spec is the body of its issue, so no repository check reads it.
- **Pull request bodies** go to `gh.exe --body-file` as a Windows path: `wslpath -w <file>`.

## Commits

`type: :gitmoji: Subject`, in English, imperative, capital first letter, no final period; the `commit-msg` hook checks it.

- Feature: `feat: :sparkles: Add the dwelling sheet page`
- Fix: `fix: :bug: Keep the selection when the map moves`
- Refactor: `refactor: :recycle: Split the map panel`
- Test: `test: :white_check_mark: Cover the empty search`
- Docs: `docs: :memo: Add the ADR on the map tiles`
- Tooling: `chore: :wrench: Add the issue tracker commands`

Pull request titles are in English (they become the squash commit); pull request bodies and every GitHub comment are in French.

## Product context

None. Every source of `specs.product_context` is a file of the repository: the vision, the functional documentation (`docs/product/fonctionnalites/`, one page per screen or block, read the page the feature touches) and the architecture decision records (`docs/adr/`, read the index and the decisions the feature touches).

## Main branch protection

On, through the `main` ruleset on GitHub. `main` cannot be deleted or force-pushed, and changes reach it only through a pull request whose `Check` and `Audit` jobs of `.github/workflows/ci.yml` passed. `Check` passes only when the `Static checks and tests` and `Browser tests` jobs succeeded. No approving review is required, so the shipper can merge a pull request that the person's own account opened. A pull request whose required checks failed or have not finished cannot be merged: fix the cause, never work around the ruleset.

## Reviewer rules

- No individual DVF sale reaches the API or the front, except the neighbourhood aggregates (data rules of `docs/product/vision.md`).
- The diff follows « Code organization », « Type safety » and « Tests and database » of `AGENTS.md`, and the `AGENTS.md` of each app it touches.
- Front: reuse the components of `apps/web/src/components` and the tokens of `globals.css`; a new component has its stories.
- Shapes crossing the API and the front live in `packages/shared`; every schema change goes through a Drizzle migration.
- No test depends on real time or on the speed of the machine (« Tests and database » of `AGENTS.md`). `pnpm real-time` refuses fixed waits; it cannot see a race, so look for it: a `getBy…` or a synchronous `expect` on what another request, effect or component fills in, right after waiting for something else. A change that adds asynchronous display to the front runs `pnpm stress --runs 3`.
- Only `feat/…` or `fix/…` branches build features: another prefix is a `major` finding.
- A change to what a user sees or does updates its page in `docs/product/fonctionnalites/`, which stays free of technical detail; a decision the ADR rules of `AGENTS.md` cover adds its ADR in `docs/adr/`.
- Serenity calibration: pull request #49 (88) is one a person would merge as is. What other features rely on here: the exports of `packages/shared`, the props and behaviour of an existing component, the layout, and the map's layers, selection and URL. A source downloaded for the pilot's département only, or a reader that fails loudly on a format the data does not use, is a scope limit and costs nothing. The Drizzle `snapshot.json` files do not count as changed lines.
