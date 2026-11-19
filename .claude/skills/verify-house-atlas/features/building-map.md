# Buildings on the map

From zoom 14, the map draws each building of the loaded territory, colored by the energy label of its latest published diagnosis (grey without one). Clicking a building outlines it and opens a panel with its address, energy label, construction year and national building identifier, and a link to the sheet of its first address, and writes that address in the search field.

## Sub-features

- `buildings-drawn` draws the buildings from zoom 14, colored from A (green) to G (red).
- `building-selected` opens the `Bâtiment sélectionné` panel for the clicked building and outlines it on the map.
- `building-address` writes the building's first address in the search field, followed by the count of its other addresses (`(+3 adresses)`), and shows the same in the panel.
- `building-no-address` says `Aucune adresse` and empties the search field for a building without address.
- `building-unavailable` says the building is unavailable when the API fails, and keeps the map usable.
- `building-no-diagnosis` says `Aucun DPE publié` and `Année inconnue` for a building without diagnosis.
- `building-sheet` leads to the sheet of the building's first address with `Ouvrir la fiche` (see the dwelling sheet).
- `building-closed` closes the panel with `Fermer`, or when the click lands outside any building.

## How to get to it (user POV)

- Open the home page, zoom in on Balma or Pechbusque, and click a building.
- Open a position directly, for example `/#18/43.614343/1.495622`.

## Driving it with verify

Preconditions:

- `verify launch --dataset pilot`. Add `--offline-basemap` to run without the IGN base map.

States to exercise:

- A building with a diagnosis.
- A building without a diagnosis.
- A click outside any building.
- A building without address.
- Error: the API is stopped.
- An empty database: no building is drawn (launch without `--dataset`).

- **Selected building.** Run `verify journey --feature building-map 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'click --role button --name "Légende et filtres"' 'click-map --lon 1.495622 --lat 43.614343 --role region --name "Carte de France"' 'expect-visible --role region --name "Bâtiment sélectionné"' 'expect-text --text "1K3ZEF251TEQ"' 'expect-text --text "2000"' 'expect-text --text "14 Rue Floréal, 31130 Balma (+3 adresses)"' 'expect-value --role searchbox --name "Rechercher une adresse" --value "14 Rue Floréal, 31130 Balma"' 'expect-painted --role region --name "Carte de France" --path selected.png' 'snapshot --path selected.aria.txt' 'expect-accessible' 'click --role button --name "Fermer"' 'expect-no-text --text "Identifiant RNB"'`. It passes, and `selected.png` shows colored buildings. The legend is folded first, so that `2000` can only be read in the panel.
- **Second view of the data.** Run `verify db "SELECT energy_label, construction_year FROM building_map WHERE rnb_id = '1K3ZEF251TEQ'" --expect-text '"energy_label":"D","construction_year":2000' --feature building-map --path selected.json`. It returns `D` and `2000`, as the panel shows.
- **Second view of the addresses.** Run `verify db "SELECT count(*) AS addresses, min(address_id) AS first FROM building_address WHERE rnb_id = '1K3ZEF251TEQ'" --expect-text '"addresses":"4","first":"31044_0329_00014"' --feature building-map --path addresses.json`. It returns 4 addresses, the first one being 14 Rue Floréal.
- **No address.** Run `verify journey --feature building-map 'goto --url /#18/43.61004/1.497985' 'expect-map-idle --role region --name "Carte de France"' 'fill --role searchbox --name "Rechercher une adresse" --value "balma"' 'click-map --lon 1.497985 --lat 43.61004 --role region --name "Carte de France"' 'expect-text --text "199PTGN61A67"' 'expect-text --text "Aucune adresse"' 'expect-no-text --text "Ouvrir la fiche"' 'expect-value --role searchbox --name "Rechercher une adresse" --value ""' 'expect-accessible'`. It passes: the field is emptied, and the panel has no link to a dwelling sheet.
- **No diagnosis.** Run `verify journey --feature building-map 'goto --url /#18/43.514467/1.463928' 'expect-map-idle --role region --name "Carte de France"' 'click-map --lon 1.463928 --lat 43.514467 --role region --name "Carte de France"' 'expect-text --text "129FH1SAP811"' 'expect-text --text "Aucun DPE publié"'`. It passes.
- **Click outside a building.** Run `verify journey --feature building-map 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'click-map --lon 1.495782 --lat 43.614103 --role region --name "Carte de France"' 'expect-no-text --text "Identifiant RNB"'`. It passes.
- **Tile.** Run `verify http GET /tiles/building_map/16/33040/23927 --expect-status 200 --feature building-map --path tile.json`. The status is `200` and the type is `application/x-protobuf`.
- **API down.** Run `verify stop --service api`, then `verify journey --feature building-map 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'click-map --lon 1.495622 --lat 43.614343 --role region --name "Carte de France"' 'expect-text --text "indisponibles pour le moment"' 'click --role button --name "Zoom in"' 'expect-map-idle --role region --name "Carte de France"' 'expect-map-view --min-zoom 18.9'`. It passes: the panel explains it, and the map still zooms. It stops the API, so it stays last.

## Gotchas

- Run `expect-map-idle` before `click-map`: a click before the tiles arrive selects nothing.
- `click-map` needs the position in the URL, an unrotated map, and a point inside the visible map.
- Buildings are drawn from zoom 14 only.
- To select a building with the keyboard, see the keyboard selection sheet.
- The legend over the map shows `1975 à 2000` and `Année inconnue`: fold it (`Légende et filtres`) before an `expect-text` on a year.
- The panel loads its data from the API after the click: wait with `expect-text`, not a screenshot.
- After `verify stop --service api`, `verify doctor` reports the API as not running: that is expected until the next launch.
