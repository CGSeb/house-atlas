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

## Architecture rules

`pnpm check` enforces them; each rule's `comment` in the config explains it.

- **dependency-cruiser** (`dependency-cruiser.base.mjs`, extended by each package's `.dependency-cruiser.mjs`, run by `pnpm deps`): no circular imports, no orphan files, every import resolvable and declared in its own `package.json`, no devDependencies in production code, no test code in production code, apps never import each other.
  - `packages/shared`: runs in the API and the browser, so no Node.js built-ins, no framework, and Zod as its only runtime dependency.
  - `apps/api`: a feature folder (`src/<feature>/`) uses another feature only through its `*.module.ts` or `*.service.ts`; shared infrastructure lives in `src/db` or its own folder. No front code.
  - `apps/web`: `src/components` never imports `src/app`. No database or Nest code: the front talks to the API over HTTP.
- **knip** (`knip.json`, run by `pnpm knip`): no unused files, exports, dependencies or binaries, including exports of `packages/shared` that no app uses.

When a rule blocks you, change the design, not the rule. If a rule is wrong, change it in the config with its reason in `comment`, and say so in your summary.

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
