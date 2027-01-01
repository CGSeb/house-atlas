---
name: verify-house-atlas
description: Launch House Atlas (Next.js front, NestJS API, PostGIS) from an empty migrated database and drive it in a real Chromium running in Docker, to look at a change in the real app, map drawing included, and keep evidence of what it shows. Use to look at a change end to end, to reproduce a UI or API bug, or when asked to "verify", "look at" or "drive" House Atlas.
---

# Verify House Atlas

This skill is the tool to look at a change in the real app. A run is: a fresh PostgreSQL database with every Drizzle migration, empty or holding the pilot territory (`--dataset pilot`), the production build of the checkout, the API and the front on free ports, and a headless Chromium (software WebGL, so MapLibre draws) in the official Playwright Docker image, driven through ARIA roles and accessible names. Proof that a behaviour holds lives in the tests: the front tests, the API e2e tests and the browser suite on the real map (`pnpm test:browser`).

`verify` below is `pnpm -s verify` (it runs `helpers/verify.ts`; `pnpm verify` with no argument prints the usage).

## Before anything

- **Docker must be running**, with the compose Postgres up (`pnpm db:up`). Never start Docker Desktop yourself: if `docker info` fails, ask the user to start it and wait.
- `pnpm install` at the root installs the harness (`helpers/` is a workspace package). The first `launch` pulls `mcr.microsoft.com/playwright:v<playwright-core version>-noble` (about 2 GB) and installs the matching Playwright server with `npx`.
- The map style and tiles come from the IGN Géoplateforme: the browser needs internet access.

## Launch

```bash
verify launch
verify launch --dataset pilot
verify launch --dataset pilot --offline-basemap
```

`--dataset pilot` loads the frozen extract of `data/pilot` (Balma and Pechbusque: addresses, parcels, buildings, energy diagnoses, sales, IRIS) through the real pipeline and fails if its join checks do not pass. Use it for any feature that shows data. Every run also has its own Martin tile server on its database. `--offline-basemap` replaces the IGN base map with a plain background, so the run needs no network.

Creates the database `house_atlas_verify_<run>` next to the compose one and runs `db:migrate` on it, runs `pnpm build` (turbo-cached), starts the API (`apps/api/dist/main.js`) and the front (`next start` on `0.0.0.0`) detached on free ports, and starts the browser container. **Ready means usable**: the API's `/health` reports its database up, the front answers its home page without the outage banner and serves the map worker, and the browser opens the front. Logs land in `.verify/<run>/` (`migrate.log`, `build.log`, `api.log`, `web.log`). It prints the URLs, including `browserSees` (`http://host.docker.internal:<port>`), the address the browser uses. One run at a time: `launch` refuses while one is up. If it fails halfway, run `verify teardown` before trying again.

## Doctor

```bash
verify doctor
```

Read-only. Exits 1 and lists `problems` when a process or the container is down, `/health`, the home page, the tile server or the map worker does not answer as expected, no migration is applied, or `HEAD` moved since the build (relaunch to verify the current code). Run it before the first drive, after any failed drive, and whenever something looks off. It never fixes anything.

## Drive

One command per user action. Each opens a fresh page on the run's last URL with its cookies (stored in `.verify/<run>/`). Always pass `--feature <id>`: it names the folder the evidence lands in.

```bash
verify browser goto --url / --feature home-map
verify browser expect-visible --role heading --name "House Atlas" --feature home-map
verify browser expect-no-text --text "Le service est momentanément indisponible" --feature api-status
verify browser click --role button --name "Zoom in" --feature home-map
verify browser fill --role searchbox --name "…" --value "…" --feature <id>
verify browser press --key Escape --feature <id>
verify browser expect-value --role searchbox --name "…" --value "…" --feature <id>
verify browser expect-url --url /… --feature <id>
verify browser expect-painted --role region --name "Carte de France" --path map-painted.png --feature home-map
verify browser snapshot --path home.aria.txt --feature home-map
verify browser screenshot --path home.png --feature home-map
verify http GET /health --service api --feature api-health --path health.json
verify db "SELECT postgis_lib_version()" --feature api-health --path postgis.json
verify stop --service api
```

- **Several actions in one page**: `verify journey --feature <id> '<action> …' '<action> …'` runs browser actions in a single page, and stops at the first failure. Use it for whatever only lives in the page: a map interaction, an open panel.

```bash
verify journey --feature building-map 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'click-map --lon 1.495622 --lat 43.614343 --role region --name "Carte de France"' 'expect-text --text "1K3ZEF251TEQ"'
```

- **Accessibility**: `expect-accessible` runs axe in the page as drawn, contrast included, and fails on serious or critical problems.
- **On the map**: `expect-map-idle` waits until the map has drawn (`aria-busy="false"`), `click-map --lon --lat` clicks a geographic position using the `#zoom/lat/lon` of the URL, and `expect-map-view --min-zoom` reads that position. Check the result through what the page shows.
- Locators are **ARIA roles and accessible names** (`--role`, `--name`, `--exact`) or `--testid`. Never CSS selectors, XPath, coordinates or DOM position. If a user action has no accessible name, that is a product gap. The accepted roles are listed in `helpers/browser.ts` (`ROLES`); add one there when a page needs it.
- `--viewport 390x844` on any action for a phone-sized page, `--color-scheme dark` for the dark theme (light by default).
- `expect-*` and a failed action exit 1: **a failed expectation fails the journey**. Do not retry with a looser check, and do not drive another way and call the original path verified.
- **The map is a WebGL canvas**: ARIA cannot see what it draws. `expect-painted` waits until the element shows at least `--min-colors` (default 24) distinct colors, which a blank or failed canvas never does, and with `--path` saves the element as drawn. A separate `screenshot` opens a new page and captures the map before it draws.
- Only pages of the launched front are driven; any other URL is refused. `verify http` reaches the API with `--service api` and the front by default; it only sends `GET`, `HEAD` and `OPTIONS`.
- `verify db` runs one statement in a read-only transaction on the run's database.
- `verify stop --service api|web` stops one server of the run, to show what a user sees when it is down.
- `--fail-request <path>` on `verify browser` or `verify journey` answers 503 to the page's requests for that path of the front (a glob: `--fail-request '/neighbourhoods/*/prices'`), to show what a user sees when **only that part** fails while the rest answers. It only sees what the browser asks; a request the front's server sends to the API is not caught: stop the API for that.
- Use the real user path. No test-only endpoints, no rows written by hand to fake a state a user could not reach.

## Evidence

A proof is: **the action, the resulting state, and stored data checked from a second view**.

- Every `verify browser` call is appended to `.verify/<run>/evidence/actions.log` (time, feature, action, options, result, URL).
- Per feature, under `.verify/<run>/evidence/<feature>/`: an ARIA snapshot and a screenshot of the end state; for the map, the `expect-painted --path` image; for the API, the `verify http` body; for stored data, a `verify db` read.
- A mutation is not proven by its success message alone: reopen the page or query the stored value.
- `verify evidence` lists the files of the run. Name the run folder in your report.
- `.verify/` is git-ignored. Proof is never committed, and cleanup never deletes it.

## Cleanup

```bash
verify teardown
```

Stops **only** the process groups and the container this run started (never anything found by name: a `next dev` the user runs is left alone), drops the run's database and forgets the browser session. **Evidence stays** in `.verify/<run>/evidence/`; confirm with `verify evidence` before teardown or `ls` after. Run it after every failed attempt too.

## Helpers

| Command                                   | Purpose                                                                                                   |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `verify launch [--dataset pilot]`         | migrated database, empty or with the pilot data, build, API, front, browser container; waits until usable |
| `verify doctor`                           | read-only health check                                                                                    |
| `verify browser <action> …`               | one Playwright action (list above)                                                                        |
| `verify journey --feature <id> '…' '…'`   | several browser actions in one page                                                                       |
| `verify http <GET\|HEAD\|OPTIONS> <path>` | request with status, headers and body                                                                     |
| `verify db "<select …>"`                  | read-only SQL cross-check                                                                                 |
| `verify stop --service api\|web`          | stop one server of the run                                                                                |
| `verify evidence`                         | list proof files                                                                                          |
| `verify teardown`                         | stop what the run started, keep proof                                                                     |

`helpers/` is the workspace package `@house-atlas/verify` (TypeScript run by Node, checked by `pnpm check` like the rest of the code).
