# Keyboard building selection

From zoom 16, a `Bâtiments visibles` list sits at the top of the right-hand column, right after the search field in the Tab order. It names up to 20 buildings drawn on the map, the closest to its center first, each with its energy label; it is a single tab stop walked with the arrow keys, Home and End. Choosing a building opens its `Bâtiment sélectionné` panel, which takes the focus, and outlines the building on the map; closing the panel with `Fermer` or Escape gives the focus back to the building of the list. A building clicked on the map gets the same outline, and the list marks it as current.

## Sub-features

- `keyboard-list` shows, from zoom 16, a list of up to 20 visible buildings with their count; below zoom 16, or without any building drawn, there is no list.
- `keyboard-choice` opens the panel of the chosen building and moves the focus into it, also when it was already open.
- `keyboard-outline` outlines the selected building on the map, whether chosen in the list or clicked, and marks it current in the list.
- `keyboard-focus-return` gives the focus back to the list entry when the panel is closed with `Fermer` or Escape, and to the map when the list leaves the page while it holds the focus.

## How to get to it (user POV)

- Open a position at zoom 16 or more, for example `/#18/43.614343/1.495622`, then press Tab twice: the first Tab reaches the search field, the second the first building of `Bâtiments visibles`. The arrow keys walk the list, Enter opens the building.

## Driving it with verify

Preconditions:

- `verify launch --dataset pilot`. Add `--offline-basemap` to run without the IGN base map.

States to exercise:

- A list of buildings at zoom 18, cut at 20.
- No list below zoom 16.
- A building chosen with the keyboard, then the panel closed with the keyboard.
- A building clicked on the map.
- A phone-sized page, with the list and the panel open together.
- Empty: a view without buildings shows no list, covered by the front tests.

- **List from the keyboard.** Run `verify journey --feature keyboard-selection 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'expect-visible --role navigation --name "Bâtiments visibles"' 'expect-text --text "20 bâtiments visibles sur la carte, les plus proches du centre."' 'expect-visible --role button --name "Bâtiment 1K3ZEF251TEQ, étiquette énergie D"' 'expect-accessible' 'snapshot --path list.aria.txt' 'screenshot --path list.png' 'press --key Tab' 'press --key Tab' 'press --key Tab' 'press --key Tab' 'press --key Enter' 'expect-text --text "14 Rue Floréal, 31130 Balma (+3 adresses)"'`. It passes: the list shows without any key, and the fourth Tab, past the `House Atlas` link, the search field and the `Carte` link of the header, lands on the building at the center, which comes first: Enter opens it.
- **Choice, outline and focus return.** Run `verify journey --feature keyboard-selection 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'press --key Tab' 'press --key Tab' 'press --key Tab' 'press --key Tab' 'press --key ArrowDown' 'press --key Enter' 'expect-visible --role region --name "Bâtiment sélectionné"' 'expect-text --text "Identifiant RNB"' 'expect-text --text "17 Rue Germinal, 31130 Balma"' 'expect-map-idle --role region --name "Carte de France"' 'expect-painted --role region --name "Carte de France" --path chosen.png' 'snapshot --path chosen.aria.txt' 'expect-accessible' 'press --key Tab' 'press --key Enter' 'expect-no-text --text "Identifiant RNB"' 'press --key Enter' 'expect-text --text "17 Rue Germinal, 31130 Balma"' 'press --key Escape' 'expect-no-text --text "Identifiant RNB"' 'press --key Enter' 'expect-text --text "17 Rue Germinal, 31130 Balma"' 'snapshot --path reopened.aria.txt'`. It passes: ArrowDown then Enter opens the panel of the second building, `chosen.png` shows it outlined in black and white, Tab then Enter on `Fermer` closes the panel, Enter reopens it because the focus is back on its list entry, and the same goes after Escape.
- **Phone-sized page.** Run `verify journey --feature keyboard-selection --viewport 390x844 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'press --key Tab' 'press --key Tab' 'press --key Tab' 'press --key Tab' 'press --key Enter' 'expect-text --text "14 Rue Floréal, 31130 Balma (+3 adresses)"' 'screenshot --path phone.png' 'expect-accessible' 'click --role button --name "Fermer"' 'expect-no-text --text "Identifiant RNB"'`. It passes: the four Tabs go through the `House Atlas` link, the `Rechercher une adresse` magnifier and the `Carte` link of the header before the list; the list and the panel are both on screen, and the `Fermer` button of the panel can still be clicked.
- **Second view of the chosen building.** Run `verify db "SELECT rnb_id, energy_label, construction_year FROM building_map WHERE rnb_id = '6MP32W9TEHX4'" --expect-text '"rnb_id":"6MP32W9TEHX4","energy_label":null,"construction_year":null' --feature keyboard-selection --path chosen.json`. It returns the building of the panel, without diagnosis nor construction year, as the panel says.
- **Outline after a click.** Run `verify journey --feature keyboard-selection 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'click-map --lon 1.495622 --lat 43.614343 --role region --name "Carte de France"' 'expect-text --text "14 Rue Floréal, 31130 Balma (+3 adresses)"' 'expect-visible --role button --name "Bâtiment 1K3ZEF251TEQ, étiquette énergie D"' 'expect-map-idle --role region --name "Carte de France"' 'expect-painted --role region --name "Carte de France" --path clicked.png'`. It passes: `clicked.png` shows the clicked building outlined.
- **No list below zoom 16.** Run `verify journey --feature keyboard-selection 'goto --url /#15.5/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'expect-no-text --text "Bâtiments visibles"'`. It passes: the right-hand column has no building list.

## Gotchas

- Run `expect-map-idle` before the first Tab: the list is filled once the map has drawn.
- The order of the list follows the distance to the center of the map: the recipes open the exact position of the URL.
- The outline is drawn on the WebGL canvas: ARIA cannot see it, so it is proven by the `expect-painted` image.
- ARIA snapshots do not show `aria-current` on a button: the current mark of the list is covered by the front tests.
- The harness cannot read the focus: a recipe proves where it is by pressing Enter and checking what opens.
