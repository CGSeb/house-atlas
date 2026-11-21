# API outage banner

The header no longer shows the state of the API. When the API does not answer, or answers without its PostGIS database, a banner under the header of every page says `Le service est momentanément indisponible : certaines informations peuvent manquer.`, announced to screen readers. When the API and its database answer, nothing is shown. The state is fetched on the server at each request.

## Sub-features

- `status-ok` shows no banner, and no technical text such as `API ok · PostGIS`, when the API reaches its database.
- `status-api-down` shows the outage banner, as an alert, on the map and on a dwelling sheet when the API does not answer.
- `status-database-down` shows the same banner when the API answers without its database.

## How to get to it (user POV)

- Open any page; the banner, when there is one, sits right under the header.

## Driving it with verify

Preconditions:

- Baseline state. Stopping the API changes the run: reset with `verify teardown` then `verify launch` afterwards. The API-down recipes stay last.

States to exercise:

- Up: API and database answer.
- API down: the API process is stopped.
- Database down: not drivable here (see Gotchas).

- **Up, on the map.** Run `verify journey --feature api-status 'goto --url /' 'expect-visible --role link --name "Carte"' 'expect-no-text --text "Le service est momentanément indisponible"' 'expect-no-text --text "API ok"' 'expect-no-text --text "PostGIS"'`. It passes: no banner and no technical text.
- **Up, on a sheet.** Run `verify journey --feature api-status 'goto --url /habitations/31044_0329_00018' 'expect-visible --role link --name "Carte"' 'expect-no-text --text "Le service est momentanément indisponible"' 'expect-no-text --text "API ok"'`. It passes.
- **Second view of the health.** Run `verify http GET /health --service api --expect-status 200 --expect-text '"database":"up"' --feature api-status --path health.json`. The API reports its database up, which is why no banner shows.
- **API down, on the map.** Run `verify stop --service api`, then `verify journey --feature api-status 'goto --url /' 'expect-visible --role alert' 'expect-text --text "Le service est momentanément indisponible : certaines informations peuvent manquer."' 'expect-visible --role region --name "Carte de France"' 'expect-accessible' 'snapshot --path api-down.aria.txt' 'screenshot --path api-down.png'`. It passes: the banner is an alert under the header, and the map still loads.
- **API down, on a sheet.** Run `verify journey --feature api-status 'goto --url /habitations/31044_0329_00018' 'expect-visible --role alert' 'expect-text --text "Le service est momentanément indisponible : certaines informations peuvent manquer."' 'expect-visible --role heading --name "Informations indisponibles pour le moment"' 'expect-accessible' 'screenshot --path api-down-sheet.png'`. It passes.
- **API down, on a phone.** Run `verify journey --feature api-status --viewport 390x844 'goto --url /' 'expect-visible --role alert' 'expect-text --text "Le service est momentanément indisponible"' 'screenshot --path api-down-phone.png'`. It passes.
- **API down, dark theme.** Run `verify journey --feature api-status --color-scheme dark 'goto --url /' 'expect-visible --role alert' 'expect-accessible' 'screenshot --path api-down-dark.png'`. It passes: the banner keeps its contrast in the dark theme.

## Gotchas

- `status-database-down` cannot be driven: the harness has no way to cut the API off from its database without touching the shared compose Postgres. It is covered by the front unit tests; report it as unreachable.
- After `verify stop --service api`, `verify doctor` reports the API as not running: that is expected until the next launch.
- The banner streams in after the rest of the page: wait for it with `expect-visible` or `expect-text`, which retry, rather than reading a snapshot taken at load.
