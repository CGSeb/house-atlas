# Keyboard building selection

From zoom 16, a `Lister les bâtiments visibles` button sits right after the search field in the Tab order; it only shows on screen while it holds the focus, or once the list is open. It opens a list of up to 20 buildings drawn on the map, the closest to its center first, each with its energy label. Choosing a building opens its `Bâtiment sélectionné` panel, which takes the focus, and outlines the building on the map; closing the panel gives the focus back to the building of the list. A building clicked on the map gets the same outline, and the list marks it `sélectionné`.

## Sub-features

- `keyboard-list` opens, from zoom 16, a list of up to 20 visible buildings with their count; below zoom 16 there is no list.
- `keyboard-choice` opens the panel of the chosen building and moves the focus into it.
- `keyboard-outline` outlines the selected building on the map, whether chosen in the list or clicked, and marks it `sélectionné` in the list.
- `keyboard-focus-return` gives the focus back to the list entry when the panel is closed with `Fermer`.

## How to get to it (user POV)

- Open a position at zoom 16 or more, for example `/#18/43.614343/1.495622`, then press Tab twice: the first Tab reaches the search field, the second the `Lister les bâtiments visibles` button. Enter opens the list, and Tab walks through its buildings.

## Driving it with verify

Preconditions:

- `verify launch --dataset pilot`. Add `--offline-basemap` to run without the IGN base map.

States to exercise:

- A list of buildings at zoom 18, cut at 20.
- No list below zoom 16.
- A building chosen with the keyboard, then the panel closed with the keyboard.
- A building clicked on the map.
- A phone-sized page, with the list and the panel open together.
- Empty: a view without buildings says `Aucun bâtiment visible sur la carte.`, covered by the front tests.

- **List from the keyboard.** Run `verify journey --feature keyboard-selection 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'press --key Tab' 'press --key Tab' 'expect-visible --role button --name "Lister les bâtiments visibles"' 'press --key Enter' 'expect-visible --role navigation --name "Bâtiments visibles"' 'expect-text --text "20 bâtiments visibles sur la carte, les plus proches du centre."' 'expect-visible --role button --name "Bâtiment 1K3ZEF251TEQ, étiquette énergie D"' 'expect-accessible' 'snapshot --path list.aria.txt' 'screenshot --path list.png'`. It passes: the button shows once focused, Enter opens the list, and the building at the center comes first.
- **Choice, outline and focus return.** Run `verify journey --feature keyboard-selection 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'press --key Tab' 'press --key Tab' 'press --key Enter' 'press --key Tab' 'press --key Tab' 'expect-visible --role button --name "Bâtiment 6MP32W9TEHX4, aucun DPE publié"' 'press --key Enter' 'expect-visible --role region --name "Bâtiment sélectionné"' 'expect-text --text "Identifiant RNB"' 'expect-text --text "17 Rue Germinal, 31130 Balma"' 'expect-map-idle --role region --name "Carte de France"' 'expect-painted --role region --name "Carte de France" --path chosen.png' 'snapshot --path chosen.aria.txt' 'expect-accessible' 'press --key Tab' 'press --key Enter' 'expect-no-text --text "Identifiant RNB"' 'press --key Enter' 'expect-text --text "17 Rue Germinal, 31130 Balma"' 'expect-visible --role button --name "Bâtiment 6MP32W9TEHX4, aucun DPE publié, sélectionné"' 'snapshot --path reopened.aria.txt'`. It passes: Enter opens the panel of the second building, `chosen.png` shows it outlined in black and white, Tab then Enter on `Fermer` closes the panel, and the next Enter reopens it because the focus is back on its list entry.
- **Phone-sized page.** Run `verify journey --feature keyboard-selection --viewport 390x844 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'press --key Tab' 'press --key Tab' 'press --key Enter' 'press --key Tab' 'press --key Enter' 'expect-text --text "14 Rue Floréal, 31130 Balma (+3 adresses)"' 'screenshot --path phone.png' 'expect-accessible' 'click --role button --name "Fermer"' 'expect-no-text --text "Identifiant RNB"'`. It passes: the open list sits under the zoom buttons and leaves the panel free, so its `Fermer` button can still be clicked.
- **Second view of the chosen building.** Run `verify db "SELECT rnb_id, energy_label, construction_year FROM building_map WHERE rnb_id = '6MP32W9TEHX4'" --expect-text '"rnb_id":"6MP32W9TEHX4","energy_label":null,"construction_year":null' --feature keyboard-selection --path chosen.json`. It returns the building of the panel, without diagnosis nor construction year, as the panel says.
- **Outline after a click.** Run `verify journey --feature keyboard-selection 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'click-map --lon 1.495622 --lat 43.614343 --role region --name "Carte de France"' 'expect-text --text "14 Rue Floréal, 31130 Balma (+3 adresses)"' 'press --key Shift+Tab' 'press --key Enter' 'expect-visible --role button --name "Bâtiment 1K3ZEF251TEQ, étiquette énergie D, sélectionné"' 'expect-map-idle --role region --name "Carte de France"' 'expect-painted --role region --name "Carte de France" --path clicked.png'`. It passes: Shift+Tab goes back from the map to the `Lister les bâtiments visibles` button, the list marks the clicked building, and `clicked.png` shows it outlined.
- **No list below zoom 16.** Run `verify journey --feature keyboard-selection 'goto --url /#15.5/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'press --key Tab' 'press --key Tab' 'expect-no-text --text "Lister les bâtiments visibles"'`. It passes: the second Tab leaves the search field for the map.

## Gotchas

- Run `expect-map-idle` before the first Tab: the list is filled once the map has drawn.
- The `Lister les bâtiments visibles` button is hidden on screen until it holds the focus, and the list is closed until it is pressed: building names only appear in the page once it is open.
- The order of the list follows the distance to the center of the map: the recipes open the exact position of the URL.
- The outline is drawn on the WebGL canvas: ARIA cannot see it, so it is proven by the `sélectionné` mark of the list and by the `expect-painted` image.
