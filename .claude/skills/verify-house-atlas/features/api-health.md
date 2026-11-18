# API health endpoint

API clients (the front, monitoring) call `GET /health` to learn whether the API runs and whether it reaches PostGIS. The body is JSON: `status` (`ok` or `degraded`), `database` (`up` or `down`) and `postgis` (the PostGIS version, or `null`).

## Sub-features

- `health-up` answers 200 with `{"status":"ok","database":"up","postgis":"<version>"}` when the database answers.
- `health-version` reports the PostGIS version actually installed in the database.

## How to get to it (user POV)

- Request `GET /health` on the API.

## Driving it with verify

Preconditions:

- Baseline state.

States to exercise:

- Up: the API reaches its migrated database.

- **Health.** Run `verify http GET /health --service api --expect-status 200 --expect-text '"database":"up"' --feature api-health --path health.json`. The status is `200` and the body is `{"status":"ok","database":"up","postgis":"3.6.4"}` or a later 3.x version.
- **Version from a second view.** Run `verify db "SELECT postgis_lib_version() AS version" --expect-text '"version":"3.' --feature api-health --path postgis.json`. The version equals `postgis` in the body.
- **Migrations applied.** Run `verify db "SELECT count(*) >= 1 AS applied FROM drizzle.__drizzle_migrations" --expect-text '"applied":true' --feature api-health`. `applied` is `true`.

## Gotchas

- The degraded answer (`"database":"down"`) cannot be driven for the same reason as `status-database-down` in `api-status`; it is covered by the API unit tests.
- `verify http` defaults to the front: always pass `--service api` for API routes.
