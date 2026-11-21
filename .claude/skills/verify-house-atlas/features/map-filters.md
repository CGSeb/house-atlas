# Legend and filters of the map

Over the map, the `Légende et filtres` panel explains the colors of the buildings (energy labels A to G, grey for a building without a published diagnosis) and filters the buildings drawn by energy label and by construction period. Unchecking a value hides its buildings, which can then no longer be selected. The active filters are written in the page address (`?dpe=…&periode=…`, next to the map position), so they survive a reload; `Tout afficher` removes them. The panel is open on a wide screen and folded on a phone; it folds and unfolds with its title button, and everything in it works with the keyboard. A building found through the address search is shown even when the filters hide it: the filters choose what the map draws and what a click on it selects.

## Sub-features

- `legend` explains each label color with its letter, and the grey of buildings without a published diagnosis (`Sans DPE publié`).
- `label-filter` hides the buildings of the unchecked energy labels, `Sans DPE publié` included.
- `period-filter` hides the buildings of the unchecked construction periods (`Avant 1949`, `1949 à 1974`, `1975 à 2000`, `2001 à 2012`, `2013 et après`, `Année inconnue`), read from the diagnosis. They are the periods of the `Quartier sélectionné` sheet.
- `filters-in-url` writes the active filters in the address and applies them again when the page opens.
- `filters-reset` shows `Tout afficher` while a filter is active, and removes every filter.
- `filters-phone` starts folded on a phone-sized screen, so that the map stays visible.
- `filters-empty` says that no building is drawn when a group has no box checked.
- `filters-neighbourhoods` stays in view below the `Quartiers visibles` list when the map is zoomed out to the neighbourhoods, and says to zoom in to see the buildings.
- `filters-keyboard` folds and unfolds the panel and toggles each filter with the keyboard.

## How to get to it (user POV)

- Open the home page: the panel is at the top right of the map, below the zoom buttons, open on a wide screen and folded on a phone.
- Open an address with filters, for example `/?dpe=A,B,C,E,F,G,aucun#18/43.614343/1.495622`.

## Driving it with verify

Preconditions:

- `verify launch --dataset pilot`. Add `--offline-basemap` to run without the IGN base map.

States to exercise:

- No filter: every building is drawn and the legend is complete.
- A label filtered out, applied by a click, then after a reload.
- A building of a filtered label clicked: nothing is selected.
- The keyboard path: fold, unfold, toggle a filter.
- A period filter given in the address.
- A phone-sized screen: the panel starts folded.
- A group with no box checked.
- The neighbourhood view, below zoom 14.

- **Legend.** Run `verify journey --feature map-filters 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'expect-visible --role region --name "Légende et filtres"' 'expect-text --text "Les bâtiments sans DPE publié sont en gris"' 'expect-visible --role checkbox --name "Sans DPE publié"' 'expect-visible --role checkbox --name "G" --exact' 'expect-visible --role checkbox --name "Année inconnue"' 'expect-no-text --text "Tout afficher"' 'expect-painted --role region --name "Carte de France" --path legend.png' 'snapshot --path legend.aria.txt' 'expect-accessible'`. It passes, and `legend.png` shows the panel next to the colored buildings.
- **Filter, reload, excluded building.** Run `verify journey --feature map-filters 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'click --role checkbox --name "D" --exact' 'expect-url --url "/?dpe=A,B,C,E,F,G,aucun#**"' 'expect-visible --role button --name "Tout afficher"'`, then `verify browser expect-visible --role button --name "Tout afficher" --feature map-filters`, which opens the saved address in a new page. Then run `verify journey --feature map-filters 'goto --url /?dpe=A,B,C,E,F,G,aucun#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'expect-visible --role button --name "Tout afficher"' 'click-map --lon 1.495622 --lat 43.614343 --role region --name "Carte de France"' 'expect-painted --role region --name "Carte de France" --path filtered.png' 'expect-no-text --text "Chargement du bâtiment"' 'expect-no-text --text "Identifiant RNB"' 'click-map --lon 1.495747 --lat 43.6142 --role region --name "Carte de France"' 'expect-text --text "6MP32W9TEHX4"' 'snapshot --path filtered.aria.txt'`. It passes: after the reload, the `D` building `1K3ZEF251TEQ` is no longer drawn nor selectable, while its neighbour without diagnosis still opens.
- **Reset.** Run `verify journey --feature map-filters 'goto --url /?dpe=A,B,C,E,F,G,aucun#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'click --role button --name "Tout afficher"' 'expect-url --url "/#**"' 'expect-map-idle --role region --name "Carte de France"' 'click-map --lon 1.495622 --lat 43.614343 --role region --name "Carte de France"' 'expect-text --text "1K3ZEF251TEQ"'`. It passes: the filter left the address and the building is selectable again.
- **Keyboard.** Run `verify journey --feature map-filters 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'fill --role searchbox --name "Rechercher une adresse" --value ""' 'press --key Tab' 'press --key Tab' 'press --key Tab' 'press --key Enter' 'expect-no-text --text "en gris"' 'press --key Enter' 'expect-text --text "en gris"' 'press --key Tab' 'press --key Tab' 'press --key Tab' 'press --key Tab' 'press --key Space' 'expect-url --url "/?dpe=A,B,C,E,F,G,aucun#**"' 'press --key Space' 'expect-url --url "/#**"'`. It passes: from the search field, a first `Tab` reaches the `Carte` link of the header, a second one the `Bâtiments visibles` list and a third one the panel title, `Enter` folds and unfolds it, `Tab` reaches the `D` box and `Space` toggles it.
- **Period filter.** Run `verify journey --feature map-filters 'goto --url /?periode=inconnue#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'expect-visible --role button --name "Tout afficher"' 'click-map --lon 1.495622 --lat 43.614343 --role region --name "Carte de France"' 'expect-painted --role region --name "Carte de France" --path period.png' 'expect-no-text --text "1K3ZEF251TEQ"' 'click-map --lon 1.495747 --lat 43.6142 --role region --name "Carte de France"' 'expect-text --text "6MP32W9TEHX4"'`. It passes: the building of 2000 is hidden, the one with an unknown year is kept.
- **Phone.** Run `verify journey --feature map-filters --viewport 390x844 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'expect-visible --role button --name "Légende et filtres"' 'expect-no-text --text "en gris"' 'expect-painted --role region --name "Carte de France" --path phone.png' 'click --role button --name "Légende et filtres"' 'expect-text --text "en gris"' 'expect-accessible'`. It passes: the panel starts folded, and `phone.png` shows the map uncovered.
- **Nothing to draw.** Run `verify journey --feature map-filters 'goto --url /?periode=#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'expect-text --text "Aucun bâtiment affiché : cochez au moins une étiquette et une période."' 'expect-painted --role region --name "Carte de France" --path empty.png' 'click --role button --name "Tout afficher"' 'expect-no-text --text "Aucun bâtiment affiché"' 'expect-accessible'`. It passes: the empty period group is explained, and `Tout afficher` brings the buildings back.
- **Neighbourhood view.** Run `verify journey --feature map-filters 'goto --url /#13/43.61/1.5' 'expect-map-idle --role region --name "Carte de France"' 'expect-visible --role navigation --name "Quartiers visibles"' 'expect-visible --role region --name "Légende et filtres"' 'expect-text --text "Zoomez pour voir les bâtiments"' 'expect-painted --role region --name "Carte de France" --path neighbourhoods.png' 'click --role button --name "Zoom in"' 'click --role button --name "Zoom in"' 'expect-map-idle --role region --name "Carte de France"' 'expect-no-text --text "Zoomez pour voir les bâtiments"' 'expect-accessible'`. It passes: `neighbourhoods.png` shows the list and the panel stacked at the top right without overlap, and the hint leaves once the buildings are drawn.
- **Second view of the data.** Run `verify db "SELECT rnb_id, energy_label, construction_year FROM building_map WHERE rnb_id IN ('1K3ZEF251TEQ', '6MP32W9TEHX4') ORDER BY rnb_id" --expect-text '"rnb_id":"1K3ZEF251TEQ","energy_label":"D","construction_year":2000' --feature map-filters --path filtered.json`. It returns `D` and `2000` for the hidden building, and no label nor year for its neighbour.

## Gotchas

- Run `expect-map-idle` before `click-map`: a click before the tiles arrive selects nothing.
- A hidden building cannot be clicked, so a click on it selects nothing: check it with `expect-painted` first, which waits long enough for a panel that would open, then `expect-no-text`.
- The checkbox of a label is named by its letter alone: pass `--exact`, or `D` also matches `Sans DPE publié`.
- The panel shows `Année inconnue` and years such as `1975 à 2000`: an `expect-text` on a building's year can match the legend instead of the building panel.
- The construction period comes from the diagnosis: every building without a published diagnosis has an unknown year.
- The keyboard recipe counts on the panel coming right after the search field in the tab order. It holds at the building zoom only: below zoom 14, the `Quartiers visibles` list comes first.
