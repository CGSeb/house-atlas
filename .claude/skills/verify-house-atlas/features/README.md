# House Atlas verification map

This directory is the maintained source for verifying the user-facing behavior of House Atlas. Read this index before driving the app, then only the sheet of the feature you touch. It is the project's only feature map: sheets describe what a user sees and does, never file paths or internals (read those from the source). `pnpm verify:check` checks the sheets against the contract below and against the harness.

`verify` stands for `pnpm -s verify` (the harness in `../helpers/`, see `../SKILL.md`).

## Baseline preconditions

- Docker is running (started by the user, never by the agent) and `pnpm db:up` has the compose Postgres up.
- `verify launch` has reached `"ready": true`: a database with every migration, empty unless the sheet's preconditions ask for `verify launch --dataset pilot`, the production build of the current checkout, the API, the front, and a Chromium in the official Playwright Docker image.
- `verify doctor` reports `healthy: true` and its build matches `HEAD`.
- The browser runs in Docker: it sees the front as `http://host.docker.internal:<port>`, which `verify launch` prints as `browserSees`. Pages are given as paths (`--url /`).
- The browser locale is `fr-FR`; the interface is in French.
- The map style comes from the IGN Géoplateforme (`data.geopf.fr`): the browser needs internet access.
- Never drive an instance this run did not launch. One instance at a time.

## Driving conventions

- Start every recipe from the baseline state unless its preconditions say otherwise. Reset with `verify teardown` then `verify launch`.
- Locate elements by ARIA role and accessible name (`--role button --name "Zoom in"`), or `--testid`; never CSS, XPath, coordinates or DOM position. A user action with no accessible name is a product gap, not a reason to use a selector.
- Treat every command as literal. Keep quoted names exactly as the page shows them, accents and middle dots (`·`) included.
- Pass `--feature <id>` on every call so proof lands in `.verify/<run>/evidence/<id>/`.
- Each `verify browser` call opens a fresh page on the last URL with the run's cookies: state that lives only in the page (an open panel, a menu) does not survive between calls. Use `verify journey` for those paths. The map position is in the URL (`/#zoom/lat/lon`).
- Recipes are executable: `verify replay` runs every `verify` command of the `- **…**` bullets, so each must work as written and assert its result (`expect-*`, `--expect-status`, `--expect-text`).
- Use `verify http` for status codes, headers and bodies a page does not show, and `verify db` for a read-only second view of stored data.

## Proof and skip reporting

- Capture the user action and the resulting state, not only the final screen.
- UI proof: an ARIA snapshot and a screenshot of the end state, plus the `actions.log` lines.
- Map proof: `verify browser expect-painted --role region --name "Carte de France" --path <name>.png`, which waits until the map is drawn and saves it from the same page. A separate `verify browser screenshot` is taken before the tiles draw and shows a blank map.
- API proof: the `verify http` output saved with `--feature <id> --path <name>.json`.
- Mutation proof: a read-only second view of the stored value (`verify db`, or a reopened page).
- Report an unreachable path with the command attempted and the unmet precondition. Do not report a skipped entry point as verified through a different path.
- A precondition the baseline cannot give makes the journey fail or be reported unreachable, and the reason goes in that sheet's `Gotchas`. Never weaken a journey to make it pass.

## Feature sheet contract

Each sheet starts with an H1 title and one paragraph describing the user-visible behavior. It then uses exactly four H2 sections in this order.

1. `Sub-features` lists short ids with one line for each behavior.
2. `How to get to it (user POV)` lists every user entry point.
3. `Driving it with verify` starts with `Preconditions:`, then `States to exercise:` (loading, empty, error, disabled, as relevant), then labeled bullets that pair each user action with the exact command and the observable result.
4. `Gotchas` lists traps that waste or invalidate a run, and every precondition the baseline cannot provide.

Keep implementation details out of the sheets: only user paths, stable handles, required state, commands and observable proof.

## Features

- [Home page and map of France](./home-map.md) covers the header, the full-frame map, its drawing and its navigation controls.
- [Common header and visual foundation](./site-header.md) covers the header of every page (`House Atlas`, the search, `Carte`), the full-screen search behind a magnifier on a phone, the search of a sheet that opens a sheet, the dark theme and the `Fermer` buttons of the panels.
- [Address search](./address-search.md) covers the search field of the header on the map, its suggestions, the keyboard choice, and the no-result and error messages.
- [Buildings on the map](./building-map.md) covers the buildings colored by energy label, and the panel of the selected building.
- [Keyboard building selection](./keyboard-selection.md) covers the list of visible buildings reached with Tab, the outline of the selected building, and the focus given back when its panel closes.
- [Dwelling sheet](./dwelling-sheet.md) covers the page of an address, opened from the search or the map: its DPE (its own or its building's), its blocks and their dated sources, missing data, IRIS kinds, the phone layout, the unknown address, the API outage and the absence of indexing.
- [Building and condominium on the dwelling sheet](./building-details.md) covers the `Bâtiment` block described from the BDNB (usage, years, materials, levels, height, dwellings, attached buildings), the `Copropriété` block from the condominium registry, the new dwellings' DPE, those attached by the number typed in their address, the missing data and the dated sources.
- [Risks of an address](./address-risks.md) covers the `Risques` block of the dwelling sheet: clay exposure at the address, seismic zone, radon, listed risks, prevention plans and natural disaster orders of the commune, the missing data, the Géorisques report link, the source and the unavailable risks.
- [Nearby services](./nearby-services.md) covers the `Services à proximité` block of the dwelling sheet: its four groups, the nearest service of each kind with its distance and its count under 1 km, the named schools, the stops and stations, the missing services, its sources and the unavailable services.
- [Neighbourhoods on the map](./neighbourhood-map.md) covers the IRIS outlines from zoom 10 to 14, the `Quartiers visibles` list, the `Quartier sélectionné` sheet, and its link.
- [Neighbourhood prices](./neighbourhood-prices.md) covers the `Prix` block of the neighbourhood sheet: the median prices of houses and apartments, their years, the threshold of 5 sales, the hidden years, the source and the unavailable prices.
- [Neighbourhood rents](./neighbourhood-rents.md) covers the `Loyers de la commune` block of the neighbourhood sheet: the apartment and house rents of the commune with their range, the estimates from nearby communes, the fragile estimates, the missing estimates, the source and the unavailable rents.
- [Legend and filters of the map](./map-filters.md) covers the legend of the building colors, the filters by energy label and construction period, their place in the address, and their keyboard use.
- [API outage banner](./api-status.md) covers the banner under the header when the API or its database does not answer, and its absence when they do.
- [API health endpoint](./api-health.md) covers `GET /health` for API clients and the PostGIS version it reports.
