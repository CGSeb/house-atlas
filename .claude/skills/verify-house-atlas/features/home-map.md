# Home page and map of France

The home page shows the House Atlas header and, below it, a full-frame interactive map centered on mainland France, drawn with the IGN plan style, with zoom and orientation controls.

## Sub-features

- `home-header` shows the `House Atlas` title as the page's level-1 heading.
- `map-drawn` draws the IGN map of France in the `Carte de France` region.
- `map-controls` offers `Zoom in`, `Zoom out` and `Drag to rotate map, click to reset north` buttons.

## How to get to it (user POV)

- Open the site root `/`.

## Driving it with verify

Preconditions:

- Baseline state: a launched run with `healthy: true`, and internet access for the IGN map style and tiles.

States to exercise:

- Loaded: the header and the drawn map.
- Before drawing: the map region exists but is blank for a moment after the page loads.

- **Open the home page.** Run `verify browser goto --url / --feature home-map`. The output has `"ok": true` and the URL ends with `/`.
- **Header.** Run `verify browser expect-visible --role heading --name "House Atlas" --feature home-map`. It passes.
- **Map drawn.** Run `verify browser expect-painted --role region --name "Carte de France" --path map-painted.png --feature home-map`. It passes with several hundred colors or more, and `map-painted.png` shows France with Paris, Toulouse and the coastline.
- **Controls.** Run `verify browser expect-visible --role button --name "Zoom in" --feature home-map`, then the same with `--name "Zoom out"`. Both pass.
- **Zoom in.** Run `verify browser click --role button --name "Zoom in" --feature home-map`. The click succeeds.
- **Proof.** Run `verify browser snapshot --path home.aria.txt --feature home-map`. The snapshot lists a `banner` with the heading `House Atlas`, then a `main` holding the region `Carte de France`, the region `Map` and the three control buttons.

## Gotchas

- The map draws after the page loads. Prove it with `expect-painted`, never with a separate `screenshot`, which captures a blank map.
- The map camera (center and zoom) is not in the URL, and each `verify browser` call opens a fresh page: the effect of `Zoom in` cannot be observed in a later call. Only the click itself is verifiable until the camera is kept in the URL.
- Without internet access the map region stays blank and `expect-painted` fails: that is a failed precondition, not a product bug.
- The control buttons are labeled in English by MapLibre, unlike the rest of the French interface.
