# API status indicator

The header of every page shows whether the API and its PostGIS database answer: a green dot with `API ok · PostGIS <version>`, an amber dot with `API ok · base injoignable`, or a red dot with `API injoignable`. The status is fetched on the server at each request.

## Sub-features

- `status-ok` shows `API ok · PostGIS <version>` when the API reaches its database.
- `status-api-down` shows `API injoignable` when the API does not answer.
- `status-database-down` shows `API ok · base injoignable` when the API answers without its database.

## How to get to it (user POV)

- Open any page; the indicator sits at the right of the header.

## Driving it with verify

Preconditions:

- Baseline state. Stopping the API changes the run: reset with `verify teardown` then `verify launch` afterwards.

States to exercise:

- Up: API and database answer.
- API down: the API process is stopped.
- Database down: not drivable here (see Gotchas).

- **Up.** Run `verify browser goto --url / --feature api-status`, then `verify browser expect-text --text "API ok · PostGIS" --feature api-status`. It passes.
- **Second view of the version.** Run `verify db "SELECT extversion FROM pg_extension WHERE extname = 'postgis'" --expect-text '"extversion":"3.' --feature api-status --path postgis.json`. The version equals the one shown in the header.
- **API down.** Run `verify stop --service api`, then `verify browser goto --url / --feature api-status` and `verify browser expect-text --text "API injoignable" --feature api-status`. It passes; the rest of the page, map included, still loads.
- **Proof.** Run `verify browser screenshot --path api-down.png --feature api-status`. The header shows a red dot and `API injoignable`.

## Gotchas

- `status-database-down` cannot be driven: the harness has no way to cut the API off from its database without touching the shared compose Postgres. It is covered by the front and API unit tests; report it as unreachable.
- After `verify stop --service api`, `verify doctor` reports the API as not running: that is expected until the next launch.
- The indicator streams in after the rest of the page: wait for the text with `expect-text`, which retries, rather than reading a snapshot taken at load.
