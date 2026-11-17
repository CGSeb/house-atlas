# House Atlas — Agent Instructions

**House Atlas** builds an atlas of French homes from open public data: a sheet per dwelling, a map, and neighbourhood statistics (energy, prices, risks, services). The product and its docs are in French; code, comments, commit messages and these instructions are in English.

## Repository map

| Path                | Purpose                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------ |
| `apps/web`          | Next.js front (App Router, MapLibre map). Read `apps/web/AGENTS.md` before touching it           |
| `apps/api`          | NestJS API (Node adapter, ESM, Drizzle on PostGIS). Read `apps/api/AGENTS.md` before touching it |
| `packages/shared`   | Zod schemas and types shared by the API and the front: the only contract between them            |
| `packages/tsconfig` | Shared TypeScript configs (`base`, `node-library`, `nestjs`, `nextjs`)                           |
| `research`          | Data sources research (inventory, join keys, interactive graph). Not linted or formatted         |
| `docker/`           | Local services: PostgreSQL + PostGIS on `:5433`, Martin vector tiles on `:3001` (`pnpm db:up`)   |
| `.claude/hooks`     | Claude Code hooks: format and lint after each edit, `pnpm check` before finishing                |
| `scripts/`          | Repository tooling (commit message check)                                                        |

## Commands

| Command                                     | Use                                                                                                                 |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`                                | Everything CI checks except the build: format, lint, typecheck, unit and e2e tests, architecture rules, unused code |
| `pnpm fix`                                  | Format everything and apply lint autofixes                                                                          |
| `pnpm build`                                | Build all packages (CI runs it too)                                                                                 |
| `pnpm dev`                                  | Front on `:3000`, API on `:4000` (needs `pnpm db:up` for a live database)                                           |
| `pnpm --filter @house-atlas/<pkg> <script>` | Run one package's script (`web`, `api`, `shared`)                                                                   |

## Definition of done

Before you commit, open a pull request or hand the work back:

1. Run `pnpm check` from the root (and `pnpm build` if you touched config, dependencies or `next.config.ts`).
2. Fix every failure and run it again until it passes. Never commit, push or report the work as done while a check fails.
3. Never skip, delete or loosen a test, a lint rule or a compiler flag to make a check pass: fix the code. Change a test or a rule only if it is wrong, and say why in your summary.
4. In your summary, give the result (for example "`pnpm check` passes, 3 tests"). If you could not run a check, say so plainly instead of implying it passes.

## Code organization

Each app follows its framework's documented structure:

- **API (NestJS feature modules):** one folder per feature, `src/<feature>/` with `<feature>.module.ts`, its controller, its service and its `dto/` (what `nest g resource <feature>` generates; use the Nest CLI schematics). Only `main.ts`, `app.module.ts` and infrastructure folders (`src/db`) live at the root of `src/`. No folders by layer (`controllers/`, `services/`, `utils/`). Controllers map HTTP to one service call; services own the logic and the data access. Do not add a repository or wrapper layer that only forwards calls.
- **Front (Next.js colocation, split by section):** routes in `src/app/`. Code used by one section (`src/app/map/**`) lives in a private folder of that section (`src/app/map/_components/`). Code used by several sections goes up to `src/app/_components/`, `src/components/` (generic UI) or `src/lib/` (non-UI). Move code up only when a second section needs it.
- **Shared:** one file per feature (`health.ts`), exported from `src/index.ts`.

## Rules and what enforces them

Every rule below fails `pnpm check` (so CI and the Claude Code stop hook) and its error message says what to do. Each dependency rule's `comment` in its config explains it.

| Rule                                                                                                                                                                                   | Enforced by                                                                                                                                                                |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No circular imports; no orphan files                                                                                                                                                   | dependency-cruiser `no-circular`, `no-orphans`                                                                                                                             |
| Every import resolves and is declared in its own `package.json`; no devDependencies or test code in production code                                                                    | dependency-cruiser `not-to-unresolvable`, `no-undeclared-dependency`, `not-to-dev-dep`, `not-to-test`                                                                      |
| Apps never import each other; what they share goes in `packages/shared`                                                                                                                | dependency-cruiser `no-app-to-app`                                                                                                                                         |
| `packages/shared` runs in the API and the browser: no Node.js built-ins, no framework, Zod as its only runtime dependency                                                              | dependency-cruiser `shared-stays-portable`, `shared-has-no-node-modules`, `shared-only-zod`                                                                                |
| API: one folder per feature with its Nest module; no loose files or layer folders in `src/`                                                                                            | `scripts/check-structure.ts` (`pnpm structure`)                                                                                                                            |
| API: a feature uses another only through its `*.module.ts` or `*.service.ts`                                                                                                           | dependency-cruiser `feature-modules-stay-encapsulated`                                                                                                                     |
| API: controllers never touch the database; only modules import controllers                                                                                                             | dependency-cruiser `controllers-stay-thin`, `controllers-only-in-their-module`                                                                                             |
| API: no front code. Front: no database or Nest code                                                                                                                                    | dependency-cruiser `no-front-code-in-api`, `no-server-code-in-web`                                                                                                         |
| Front: only `app`, `components` and `lib` in `src/`; shared code never imports routes; a section's private folders (`src/app/<section>/_*/`) are only used inside that section         | `scripts/check-structure.ts`; dependency-cruiser `shared-code-does-not-import-routes`, `private-folders-stay-in-their-section`, `root-routes-skip-section-private-folders` |
| Small units: files ≤ 300 lines, functions ≤ 60 lines and 20 statements, complexity ≤ 12, nesting ≤ 3, ≤ 4 parameters, ≤ 3 nested callbacks (tests are exempt from the function limits) | oxlint `max-lines`, `max-lines-per-function`, `max-statements`, `complexity`, `max-depth`, `max-params`, `max-nested-callbacks`                                            |
| No unused files, exports, dependencies or binaries, including `packages/shared` exports no app uses                                                                                    | knip (`pnpm knip`)                                                                                                                                                         |
| Types: no `any`, no unsafe values, no non-null assertions, exhaustive switches, floating promises handled                                                                              | TypeScript strict flags and oxlint type-aware rules                                                                                                                        |
| Format and commit messages                                                                                                                                                             | Prettier; lefthook `commit-msg`                                                                                                                                            |

When a rule blocks you, change the design, not the rule: split the file or the function, move the code to the folder that owns it, go through the other feature's service. A size limit hit means the unit does too much. If a rule is genuinely wrong, change it in its config with the reason, and say so in your summary. A one-off exception goes on the offending line (`// oxlint-disable-next-line <rule> -- <reason>`) and needs the user's approval.

When the user corrects the same mistake twice, encode it: add a check here that fails on it, prove it fails on the real mistake, and add its row to this table.

## Type safety

The compiler and the linter are strict on purpose (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, oxlint `no-unsafe-*`, warnings fail). Work with them:

- No `any`, no `!` non-null assertions, no `as` casts to a narrower type, no `@ts-ignore`. Narrow with type guards or parse with Zod.
- Validate every boundary at runtime with Zod: HTTP bodies and params (`StandardSchemaValidationPipe`), environment variables, API responses read by the front, imported data files.
- Shapes that cross the API/front boundary are defined once in `packages/shared` and imported on both sides.
- `typedRoutes` is on: links to routes that do not exist are type errors.

## Code conventions

- ESM everywhere: relative imports end in `.js` in the API and `shared`; use `import.meta.dirname`, not `__dirname`.
- Tests run on Vitest (`*.spec.ts` unit, `*.e2e-spec.ts` API end to end); mocks are `vi.fn()`.
- No descriptive comments (what a line does, restating a name). Keep only structured docs (TSDoc), tool directives and, rarely, a non-obvious _why_. Comments are in English.
- Prefer a first-party Nest package over a new library (list in `apps/api/AGENTS.md`).
- Dependency versions shared by several packages live in the `catalog` of `pnpm-workspace.yaml` (`"typescript": "catalog:"`).

## Git

- Branches: `feat/…`, `fix/…`, `docs/…`, `chore/…`, `ci/…`, `refactor/…`. Never commit to `main`.
- Commit messages in English: `type: :gitmoji: Subject` (imperative, capital first letter, no final period), for example `feat: :sparkles: Add the dwelling sheet page`. The `commit-msg` hook checks it.
- Pre-commit hooks format staged files and lint them. Do not bypass them with `--no-verify`.
- Commit only when the user asks.

## Environment

- Docker must already be running for `pnpm db:up` and anything that needs Postgres. Never start Docker Desktop yourself: if `docker info` fails, ask the user to start it.
- Never read or print `.env`; `.env.example` lists the variables.
