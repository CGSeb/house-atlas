# House Atlas — Agent Instructions

**House Atlas** builds an atlas of French homes from open public data: a sheet per dwelling, a map, and neighbourhood statistics (energy, prices, risks, services). Languages are set in « Languages » below.

## Repository map

| Path                                | Purpose                                                                                                                                                                                                                  |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `apps/web`                          | Next.js front (App Router, MapLibre map). Read `apps/web/AGENTS.md` before touching it                                                                                                                                   |
| `apps/api`                          | NestJS API (Node adapter, ESM, Drizzle on PostGIS). Read `apps/api/AGENTS.md` before touching it                                                                                                                         |
| `apps/pipeline`                     | Data pipeline (DuckDB, then PostGIS): extracts the pilot territory into `data/pilot`, loads it, checks its joins                                                                                                         |
| `data/pilot`                        | Frozen pilot extract (Parquet and manifest), committed. `data/raw` keeps the downloads and is not versioned                                                                                                              |
| `data/local`                        | Local extracts that are not versioned, such as `toulouse` (the pilot plus Toulouse and four neighbours, ADR 0016). Tests and CI never read them                                                                          |
| `packages/shared`                   | Zod schemas and types shared by the API and the front: the only contract between them                                                                                                                                    |
| `packages/tsconfig`                 | Shared TypeScript configs (`base`, `node-library`, `nestjs`, `nextjs`)                                                                                                                                                   |
| `docs/agents`                       | Agent workflow of the factorydeck-skills plugin: settings (`factory.yml`), notes on checks, commits and reviewer rules (`factory-notes.md`), `gh.exe` commands (`git-host.md`, `tracker.md`)                             |
| `docs/product`                      | Product vision, design direction, and functional documentation of what the product does today (`fonctionnalites/`). Specs to build live in their GitHub issues                                                           |
| `docs/adr`                          | Architecture decision records: why the project is built the way it is                                                                                                                                                    |
| `research`                          | Data sources research (inventory, join keys, interactive graph). Not linted or formatted                                                                                                                                 |
| `docker/`, `Dockerfile`             | Local stack: PostgreSQL + PostGIS on `:5433`, Martin vector tiles on `:3001`, and the app in dev mode (repo mounted, hot reload). The `Dockerfile` builds the dev image and the production images of `compose.prod.yaml` |
| `.claude/hooks`                     | Claude Code hooks: guard risky commands, format and lint after each edit                                                                                                                                                 |
| `.claude/skills/verify-house-atlas` | Live verification skill: launches the app from an empty database, drives it in a real browser, to look at a change in the real app                                                                                       |
| `tests/browser`                     | Browser tests on the real map (Playwright): launch the app once with the pilot data and drive the map in Chromium                                                                                                        |
| `scripts/`                          | Repository tooling (commit message check)                                                                                                                                                                                |

## Commands

| Command                                     | Use                                                                                                                                                                                                |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`                                | Everything CI checks except the build: format, lint, typecheck, unit and e2e tests, architecture rules, unused code                                                                                |
| `pnpm fix`                                  | Format everything and apply lint autofixes                                                                                                                                                         |
| `pnpm build`                                | Build all packages (CI runs it too)                                                                                                                                                                |
| `pnpm agent:setup`                          | Prepare a git worktree: share the main checkout's `.env`, install dependencies, check that Postgres answers                                                                                        |
| `pnpm storybook`                            | Component library on `:6006`                                                                                                                                                                       |
| `pnpm db:up`                                | PostGIS and Martin only: what `pnpm check` and the tests need                                                                                                                                      |
| `pnpm app:up`, `pnpm app:down`              | The whole app in Docker, in dev mode with hot reload: migrations, shared watch, API on `:4000`, front on `:3000`. `pnpm app:prod` runs the production images instead. No `pnpm dev`                |
| `pnpm data:load`, `pnpm data:validate`      | Load `data/pilot` into `DATABASE_URL` and check its joins; `pnpm data:extract [source…]` rebuilds the extract, or only the named sources                                                           |
| `pnpm data:toulouse`                        | Extract, load and validate the local `toulouse` territory into `data/local/toulouse`. `TERRITORY=toulouse` selects it for any `data:` command; the default stays `pilot`                           |
| `pnpm test:browser [playwright args]`       | Browser tests on the real map: one launch of the app (pilot data, production build, tiles, offline base map), then the suite (`pnpm test:browser -g Filtre`). Not part of `pnpm check`             |
| `pnpm stress [--runs <n>] [--seed <n>]`     | Find the front tests that depend on speed: the suite 10 times, shuffled, with React slowed down by a random delay. A failed run prints the command that replays its seed. Not part of `pnpm check` |
| `pnpm --filter @house-atlas/<pkg> <script>` | Run one package's script (`web`, `api`, `pipeline`, `shared`)                                                                                                                                      |

## Definition of done

Before you commit, open a pull request or hand the work back:

1. Run `pnpm check` from the root (and `pnpm build` if you touched config, dependencies or `next.config.ts`). It needs the local Postgres (`pnpm db:up`), since the API e2e tests run against a real database.
2. When the change alters what a user sees or does, prove each behaviour with a test that asserts it: a front test for what the user sees, an API e2e test for the figures. The `verify-house-atlas` skill stays available to look at a change in the real app.
3. A change to the map, its page, its panel or the tiles also ends with `pnpm test:browser` (it needs Docker and the local Postgres). A case enters that suite only for what goes through the real map: its style and colors, layers and filters, selection by click, the URL parameters it writes, the tiles, the production build, or the real wiring between the front, the API and the tiles. Everything else is proven by a front test or an API e2e test.
4. Fix every failure and run it again until it passes. Never commit, push or report the work as done while a check fails.
5. Never skip, delete or loosen a test, a lint rule or a compiler flag to make a check pass: fix the code. Change a test or a rule only if it is wrong, and say why in your summary.
6. In your summary, give the result (for example "`pnpm check` passes, 3 tests"). If you could not run a check, say so plainly instead of implying it passes.

## Code organization

Each app follows its framework's documented structure:

- **API (NestJS feature modules):** one folder per feature, `src/<feature>/` with `<feature>.module.ts`, its controller, its service and its `dto/` (what `nest g resource <feature>` generates; use the Nest CLI schematics). Only `main.ts`, `app.module.ts` and infrastructure folders (`src/db`) live at the root of `src/`. No folders by layer (`controllers/`, `services/`, `utils/`). Controllers map HTTP to one service call; services own the logic and the data access. Do not add a repository or wrapper layer that only forwards calls.
- **Front (Next.js colocation, split by section):** App Router routes in `src/app/`; API routes in `src/pages/` (Next.js pages API — every file there becomes a public route; the tile server route lives there, ADR 0035). Code used by one section (`src/app/map/**`) lives in a private folder of that section (`src/app/map/_components/`). Code used by several sections goes up to `src/app/_components/`, `src/components/` (generic UI) or `src/lib/` (non-UI). Move code up only when a second section needs it.
- **Shared:** one file per feature (`health.ts`), exported from `src/index.ts`.

## Rules and what enforces them

Every rule below fails `pnpm check` (so CI) and its error message says what to do. Each dependency rule's `comment` in its config explains it.

| Rule                                                                                                                                                                                    | Enforced by                                                                                                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No circular imports; no orphan files                                                                                                                                                    | dependency-cruiser `no-circular`, `no-orphans`                                                                                                                             |
| Every import resolves and is declared in its own `package.json`; no devDependencies or test code in production code                                                                     | dependency-cruiser `not-to-unresolvable`, `no-undeclared-dependency`, `not-to-dev-dep`, `not-to-test`                                                                      |
| Apps never import each other; what they share goes in `packages/shared`                                                                                                                 | dependency-cruiser `no-app-to-app`                                                                                                                                         |
| `packages/shared` runs in the API and the browser: no Node.js built-ins, no framework, Zod as its only runtime dependency                                                               | dependency-cruiser `shared-stays-portable`, `shared-has-no-node-modules`, `shared-only-zod`                                                                                |
| API: one folder per feature with its Nest module; no loose files or layer folders in `src/`                                                                                             | `scripts/check-structure.ts` (`pnpm structure`)                                                                                                                            |
| API: a feature uses another only through its `*.module.ts` or `*.service.ts`                                                                                                            | dependency-cruiser `feature-modules-stay-encapsulated`                                                                                                                     |
| API: controllers never touch the database; only modules import controllers                                                                                                              | dependency-cruiser `controllers-stay-thin`, `controllers-only-in-their-module`                                                                                             |
| API: no front code. Front: no database or Nest code                                                                                                                                     | dependency-cruiser `no-front-code-in-api`, `no-server-code-in-web`                                                                                                         |
| Front: only `app`, `components`, `lib` and `pages` in `src/`; shared code never imports routes; a section's private folders (`src/app/<section>/_*/`) are only used inside that section | `scripts/check-structure.ts`; dependency-cruiser `shared-code-does-not-import-routes`, `private-folders-stay-in-their-section`, `root-routes-skip-section-private-folders` |
| Small units: files ≤ 300 lines, functions ≤ 60 lines and 20 statements, complexity ≤ 12, nesting ≤ 3, ≤ 4 parameters, ≤ 3 nested callbacks (tests are exempt from the function limits)  | oxlint `max-lines`, `max-lines-per-function`, `max-statements`, `complexity`, `max-depth`, `max-params`, `max-nested-callbacks`                                            |
| No unused files, exports, dependencies or binaries, including `packages/shared` exports no app uses                                                                                     | knip (`pnpm knip`)                                                                                                                                                         |
| Types: no `any`, no unsafe values, no non-null assertions, exhaustive switches, floating promises handled                                                                               | TypeScript strict flags and oxlint type-aware rules                                                                                                                        |
| At least 80% of the executable lines changed in `apps/api/src` and `apps/web/src` since `origin/main` are run by a test                                                                 | `scripts/check-changed-coverage.ts` (`pnpm coverage:changed`)                                                                                                              |
| Every component of `apps/web/src/components` has a Storybook story, and its stories pass axe                                                                                            | `apps/web/src/components/stories.test.tsx`, `build-storybook`                                                                                                              |
| No comment added to the code, tool directives aside                                                                                                                                     | `scripts/check-comments.ts` (`pnpm comments`)                                                                                                                              |
| No test waits a fixed time or bounds real elapsed time                                                                                                                                  | `scripts/check-real-time.ts` (`pnpm real-time`)                                                                                                                            |
| Individual DVF sales stay out of the front and of the API, except the neighbourhood aggregates                                                                                          | `scripts/check-product.ts` (`pnpm product`)                                                                                                                                |
| Migrations match the Drizzle schema                                                                                                                                                     | CI runs `db:generate` and fails if it creates a file                                                                                                                       |
| Environment variables are valid before the app starts                                                                                                                                   | Zod schemas in `config/env.ts`, `lib/server-env.ts`, `lib/public-env.ts`                                                                                                   |
| Agents do not push to `main`, bypass git hooks or read `.env`; a feature branch is force-pushed only with `--force-with-lease`                                                          | Claude Code `PreToolUse` hook (`scripts/command-guard.ts`)                                                                                                                 |
| Format and commit messages                                                                                                                                                              | Prettier; lefthook `commit-msg`                                                                                                                                            |

When a rule blocks you, change the design, not the rule: split the file or the function, move the code to the folder that owns it, go through the other feature's service. A size limit hit means the unit does too much. If a rule is genuinely wrong, change it in its config with the reason, and say so in your summary. A one-off exception goes on the offending line (`// oxlint-disable-next-line <rule> -- <reason>`) and needs the user's approval.

When the user corrects the same mistake twice, encode it: add a check here that fails on it, prove it fails on the real mistake, and add its row to this table.

## Type safety

The compiler and the linter are strict on purpose (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, oxlint `no-unsafe-*`, warnings fail). Work with them:

- No `any`, no `!` non-null assertions, no `as` casts to a narrower type, no `@ts-ignore`. Narrow with type guards or parse with Zod.
- Validate every boundary at runtime with Zod: HTTP bodies and params (`StandardSchemaValidationPipe`), environment variables, API responses read by the front, imported data files.
- Shapes that cross the API/front boundary are defined once in `packages/shared` and imported on both sides.
- `typedRoutes` is on: links to routes that do not exist are type errors.

## Tests and database

- **API unit tests** (`*.spec.ts`, `pnpm test`): a service or a function on its own, collaborators replaced with `vi.fn()`.
- **API e2e tests** (`*.e2e-spec.ts`, `pnpm test:e2e`): the real `AppModule` over HTTP (`app.inject`) against a real PostGIS. Vitest's global setup creates an empty database next to the one in `DATABASE_URL`, applies every migration, gives its URL through `inject('databaseUrl')`, and drops it afterwards. Never mock the database in an e2e test; test what a client of the API observes.
- **Front tests** (`*.test.tsx`, `pnpm test` in `apps/web`): Testing Library on happy-dom; query by role or visible text and assert what the user sees. An async server component renders with `render(await Component())`; stub `fetch` with `vi.stubGlobal`.
- **No test depends on real time or on the speed of the machine**: no fixed wait (`new Promise((resolve) => setTimeout(resolve, n))`, `page.waitForTimeout`) and no upper bound on elapsed time. Wait for the event or the state (`findBy…`, `waitFor`), or move a controlled clock (`vi.useFakeTimers`, then `act(() => vi.advanceTimersByTimeAsync(n))`) to prove that nothing happens. A poll inside a loop is fine. Two parts of a page never update at the same instant: having waited for one, wait for the other too (`await findBy…`, not `getBy…`). Fix a flaky test in its cause, never with a retry or a longer wait; `pnpm stress` finds and replays it.
- **Schema changes**: edit `apps/api/src/db/schema.ts`, run `pnpm --filter @house-atlas/api db:generate` and commit the generated folder in `apps/api/drizzle/`; never edit a migration that is on `main`. SQL Drizzle cannot express (extensions, functions) goes in a custom migration: `drizzle-kit generate --custom --name <name>`. `pnpm db:migrate` applies migrations to the local database.
- **Pilot data**: a figure is proven by the API e2e test that computes it, on the rows that test inserts; the joins of the pilot (`data/pilot`) are proven by `pnpm data:validate`. The tables belong to the Drizzle schema; the pipeline only fills them. A join rate below its minimum in `apps/pipeline/src/checks.ts` is a data problem to fix, not a threshold to lower.
- **Environment variables** are parsed with Zod at startup: `apps/api/src/config/env.ts` (read through `ConfigService<Env, true>`), `apps/web/src/lib/server-env.ts` (server only) and `apps/web/src/lib/public-env.ts` (`NEXT_PUBLIC_*`, read by full name). A new variable goes in its schema and in `.env.example`; never read `process.env` elsewhere.

## Product and design

- To build the next features, follow the `build-feature` skill of the factorydeck-skills plugin.
- Before a spec goes to `agent:ready`, run the plugin's `check-spec` skill on it with the person; it marks the spec `Vérifiée :`. Otherwise `build-feature` checks it before building, and an open product choice is asked on the issue (`agent:needs-spec`) instead of being built.
- The work queue is the GitHub issues labelled `spec`. The spec is the issue body (`specs.location: issue`), whose acceptance criteria define done; the repository holds no spec file. Read `docs/product/vision.md` first, then the page of `docs/product/fonctionnalites/` that describes what the feature changes.
- `docs/product/fonctionnalites/` describes what the product does today, for a person, with no technical detail (no table, column, route or code). A change to what a user sees or does updates its page in the same pull request; a new screen or block gets a page and its line in the README. Once a spec is delivered, its behaviour lives in these pages, not in its closed issue.
- When writing or reviewing a spec, read `docs/adr/README.md` and the relevant ADRs. Link them in the issue. If the spec introduces or changes a decision that is hard to undo or constrains later features (a technology, a data source, a join key, a rule on what is never shown), include the new or replacement ADR in the acceptance criteria.
- In the pull request that implements the spec, link the issue in the relevant rows of `docs/adr/README.md`. For each new decision, use `docs/adr/modele.md`, cite the issue under `Sources` and add the ADR to the index. If a decision changes, write a replacement ADR and update only the old ADR's status and its index entry to point to the replacement. Never rewrite an accepted decision.
- A new spec is written with the plugin's `write-spec` skill straight into its issue: label `spec`, the spec as the body, without a title line or a `Statut :` line (labels and the issue's state carry the status), its `Dépend de :` line naming issues (`#74, #75`). For each spec it depends on, add a `blocked by` relationship to that spec's issue, even a closed one: `build-feature` reads the relationships, not the body. `gh.exe api -X POST repos/CGSeb/house-atlas/issues/<issue>/dependencies/blocked_by -F issue_id=<id>`, where `<id>` is the blocking issue's `id` from `gh.exe api repos/CGSeb/house-atlas/issues/<number> --jq .id`, not its number. Label the issue `agent:ready` once its body carries its `Vérifiée :` line; before that, a worker would build an unchecked spec.
- Colors come from the tokens of `apps/web/src/app/globals.css` (`bg-surface-raised`, `text-muted`, `border-border`…), energy label colors from `src/lib/energy-labels.ts`. Reuse a component of `src/components` before writing one.

## Code conventions

- ESM everywhere: relative imports end in `.js` in the API and `shared`; use `import.meta.dirname`, not `__dirname`.
- **Never add a comment to the code**: no descriptive comment, no TSDoc, no _why_. Names, types and tests say what the code does; a reason worth keeping goes in the commit message or the pull request. Only tool directives stay (`// oxlint-disable-next-line`, `// @ts-expect-error`, `/* v8 ignore */`, `/// <reference …>`). Existing comments stay until their code changes.
- Prefer a first-party Nest package over a new library (list in `apps/api/AGENTS.md`).
- Dependency versions shared by several packages live in the `catalog` of `pnpm-workspace.yaml` (`"typescript": "catalog:"`).

## Languages

- **French**: what a person reads about the product or the work: the interface, `docs/`, `research/`, issues, pull request descriptions and every comment on GitHub (reviews, issues, merge reports).
- **English**: what sits with the code or drives the agents: code, comments, commit messages, pull request titles (they become the squash commit message), branch names, `AGENTS.md`, `CLAUDE.md` and the skills.

## Git

- Branches: `feat/…`, `fix/…`, `docs/…`, `chore/…`, `ci/…`, `refactor/…`. Never commit to `main`.
- Commit messages in English: `type: :gitmoji: Subject` (imperative, capital first letter, no final period), for example `feat: :sparkles: Add the dwelling sheet page`. The `commit-msg` hook checks it.
- Pre-commit hooks format staged files and lint them. Do not bypass them with `--no-verify`.
- Commit only when the user asks.

## Environment

- Docker must already be running for `pnpm db:up` and anything that needs Postgres. Never start Docker Desktop yourself: if `docker info` fails, ask the user to start it.
- Never read or print `.env`; `.env.example` lists the variables.
- In a git worktree, run `pnpm agent:setup` first. All worktrees share the Postgres of the main checkout: run `pnpm db:up` and `pnpm app:up` only there, since Docker Compose names its project after the folder and a second stack would collide on the ports.

## Agent workflow

Specs, labels, checks, models and merge policy for agents: `docs/agents/factory.yml`; notes on checks and commits, and the rules for the reviewer: `docs/agents/factory-notes.md`. Git host commands: `docs/agents/git-host.md`. Issue commands: `docs/agents/tracker.md`.
