# Home page and map of France

The home page shows the common header (see the `site-header` sheet) and, below it, a full-frame interactive map centered on mainland France, drawn with the IGN plan style, with zoom and orientation controls.

## Sub-features

- `home-header` shows the `House Atlas` link of the header as the page's level-1 heading.
- `map-drawn` draws the IGN map of France in the `Carte de France` region.
- `site-not-indexed` asks search engines not to index the page.
- `map-position` keeps the zoom and the center in the page URL (`/#zoom/lat/lon`).
- `map-controls` offers `Zoom in`, `Zoom out` and `Drag to rotate map, click to reset north` buttons.

## How to get to it (user POV)

- Open the site root `/`.
- Open a position directly: `/#zoom/lat/lon`.

## Driving it with verify

Preconditions:

- Baseline state: a launched run with `healthy: true`, and internet access for the IGN map style and tiles.

States to exercise:

- Loaded: the header and the drawn map.
- Before drawing: the map region exists but is blank for a moment after the page loads.

- **Open the home page.** Run `verify browser goto --url / --feature home-map`. The output has `"ok": true` and the URL ends with `/`.
- **Header.** Run `verify browser expect-visible --role heading --name "House Atlas" --feature home-map`. It passes.
- **Map drawn.** Run `verify browser expect-painted --role region --name "Carte de France" --path map-painted.png --feature home-map`. It passes with several hundred colors or more, and `map-painted.png` shows France with Paris, Toulouse and the coastline.
- **Controls.** Run `verify browser expect-visible --role button --name "Zoom in" --feature home-map`, then `verify browser expect-visible --role button --name "Zoom out" --feature home-map`. Both pass.
- **Zoom in.** Run `verify journey --feature home-map 'goto --url /#10/43.6/1.45' 'expect-map-idle --role region --name "Carte de France"' 'click --role button --name "Zoom in"' 'expect-map-idle --role region --name "Carte de France"' 'expect-map-view --min-zoom 10.9'`. It passes and the URL ends with `#11/43.6/1.45`.
- **Not indexed.** Run `verify http GET / --expect-status 200 --expect-text 'noindex' --feature home-map --path home.json`. It passes.
- **Accessible.** Run `verify browser expect-accessible --feature home-map`. It finds no serious problem.
- **Proof.** Run `verify browser snapshot --path home.aria.txt --feature home-map`. The snapshot lists a `banner` with the heading `House Atlas`, the `Rechercher une adresse` search field and the `Carte` link, then a `main` holding the region `Carte de France`, the region `Map` and the three control buttons.

## Gotchas

- The map draws after the page loads. Prove it with `expect-painted`, never with a separate `screenshot`, which captures a blank map.
- `verify` drives the production build. React Strict Mode only runs under `pnpm dev`, so a double mount is covered by the front tests, not by these recipes.
- A map interaction spans several actions on one page: use `verify journey`, not separate `verify browser` calls.
- Without internet access the IGN map stays blank and `expect-painted` fails, unless the run uses `--offline-basemap`, which draws a plain colored grid.
- The control buttons are labeled in English by MapLibre, unlike the rest of the French interface.
