# Buildings on the map

From zoom 14, the map draws each building of the loaded territory, colored by the energy label of its latest published diagnosis (grey without one). Clicking a building opens a panel with its energy label, construction year and national building identifier.

## Sub-features

- `buildings-drawn` draws the buildings from zoom 14, colored from A (green) to G (red).
- `building-selected` opens the `Bâtiment sélectionné` panel for the clicked building.
- `building-no-diagnosis` says `Aucun DPE publié` and `Année inconnue` for a building without diagnosis.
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
- An empty database: no building is drawn (launch without `--dataset`).

- **Selected building.** Run `verify journey --feature building-map 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'click-map --lon 1.495622 --lat 43.614343 --role region --name "Carte de France"' 'expect-visible --role region --name "Bâtiment sélectionné"' 'expect-text --text "1K3ZEF251TEQ"' 'expect-text --text "2000"' 'expect-painted --role region --name "Carte de France" --path selected.png' 'snapshot --path selected.aria.txt' 'expect-accessible' 'click --role button --name "Fermer"' 'expect-no-text --text "1K3ZEF251TEQ"'`. It passes, and `selected.png` shows colored buildings.
- **Second view of the data.** Run `verify db "SELECT energy_label, construction_year FROM building_map WHERE rnb_id = '1K3ZEF251TEQ'" --expect-text '"energy_label":"D","construction_year":2000' --feature building-map --path selected.json`. It returns `D` and `2000`, as the panel shows.
- **No diagnosis.** Run `verify journey --feature building-map 'goto --url /#18/43.514467/1.463928' 'expect-map-idle --role region --name "Carte de France"' 'click-map --lon 1.463928 --lat 43.514467 --role region --name "Carte de France"' 'expect-text --text "129FH1SAP811"' 'expect-text --text "Aucun DPE publié"'`. It passes.
- **Click outside a building.** Run `verify journey --feature building-map 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'click-map --lon 1.495782 --lat 43.614103 --role region --name "Carte de France"' 'expect-no-text --text "Identifiant RNB"'`. It passes.
- **Tile.** Run `verify http GET /tiles/building_map/16/33040/23927 --expect-status 200 --feature building-map --path tile.json`. The status is `200` and the type is `application/x-protobuf`.

## Gotchas

- Run `expect-map-idle` before `click-map`: a click before the tiles arrive selects nothing.
- `click-map` needs the position in the URL, an unrotated map, and a point inside the visible map.
- Buildings are drawn from zoom 14 only.
- A building cannot be selected with the keyboard yet: that is a product gap.
