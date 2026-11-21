# Neighbourhoods on the map

From zoom 10 to below 14, the map draws the outlines of the neighbourhoods (IRIS zones) of the loaded territory instead of the buildings, and lists the ones in view as buttons. Clicking a neighbourhood, or choosing it in the list, highlights it and opens the `Quartier sélectionné` sheet: its name, its commune, its number of buildings, and the distributions of its energy labels and construction periods, each with the number of energy diagnoses (DPE) it rests on. The selected neighbourhood is kept in the URL (`?quartier=<IRIS code>`), so a reload or a shared link reopens it.

## Sub-features

- `neighbourhoods-drawn` draws the IRIS outlines from zoom 10 to below 14, and the buildings again from zoom 14.
- `neighbourhoods-listed` lists every neighbourhood in view under `Quartiers visibles`, with its commune (`Centre Ancien – Balma`), as buttons. The list is one Tab stop after the search field, walked with the arrow keys, Home and End; the selected neighbourhood is marked as current.
- `neighbourhood-selected` highlights the clicked or chosen neighbourhood and opens the `Quartier sélectionné` sheet, without leaving the page.
- `neighbourhood-facts` shows the name, `<commune> · IRIS <code>`, `<n> bâtiments` (RNB), and two tables: `Étiquettes DPE (sur <n> DPE)` and `Période de construction (sur <n> DPE indiquant l’année)`, each row with its count and share, the bars repeating the table.
- `neighbourhood-no-diagnosis` says `Aucun DPE publié dans ce quartier` instead of the tables; a table whose diagnoses lack its value says so in its place.
- `neighbourhood-not-found` says `Quartier introuvable` for a link to an unknown IRIS code.
- `neighbourhood-url` writes `?quartier=<code>` in the URL; reloading it reopens the sheet, closing it removes it.
- `neighbourhood-unavailable` says the neighbourhood is unavailable when the API fails.
- `neighbourhood-closed` closes the sheet with `Fermer`, or when the click lands outside any neighbourhood.

## How to get to it (user POV)

- Open the home page, zoom in on Balma or Pechbusque until the outlines show (zoom 10 to 13), or zoom out from the buildings.
- Open a position directly, for example `/#13/43.61/1.5`, then click a neighbourhood or Tab from the search field to the `Quartiers visibles` list.
- Open a shared link such as `/?quartier=310440103#13/43.6123/1.4948`.

## Driving it with verify

Preconditions:

- `verify launch --dataset pilot`. Add `--offline-basemap` to run without the IGN base map. The last recipe stops the API, so it stays last.

States to exercise:

- From the buildings (zoom 14 and more) to the neighbourhoods (below 14), and back.
- A neighbourhood of Balma, then one of Pechbusque.
- Chosen with the keyboard from the `Quartiers visibles` list.
- Reloaded from its link.
- A neighbourhood without diagnosis: every IRIS of the pilot has some, covered by the API and front tests.
- A link to an unknown IRIS code.
- Error: the API is stopped.

- **Zoom out to the neighbourhoods and click one.** Run `verify journey --feature neighbourhood-map 'goto --url /#14.5/43.6123/1.4948' 'expect-map-idle --role region --name "Carte de France"' 'expect-no-text --text "Quartiers visibles"' 'click --role button --name "Zoom out"' 'expect-map-idle --role region --name "Carte de France"' 'expect-visible --role navigation --name "Quartiers visibles"' 'expect-visible --role button --name "Centre Ancien – Balma"' 'expect-painted --role region --name "Carte de France" --path neighbourhoods.png' 'click-map --lon 1.494766 --lat 43.612348 --role region --name "Carte de France"' 'expect-visible --role region --name "Quartier sélectionné"' 'expect-visible --role heading --name "Centre Ancien"' 'expect-text --text "Balma · IRIS 310440103"' 'expect-text --text "953 bâtiments"' 'expect-text --text "(sur 512 DPE)"' 'expect-text --text "236 (46 %)"' 'expect-text --text "(sur 355 DPE indiquant l’année)"' 'expect-text --text "Avant 1949"' 'expect-painted --role region --name "Carte de France" --path selected.png' 'snapshot --path selected.aria.txt' 'expect-accessible'`. It passes, and `selected.png` shows the outlines with Centre Ancien highlighted.
- **Second view of the totals.** Run `verify db "SELECT (SELECT count(*) FROM building b JOIN iris_zone z ON z.code = '310440103' AND ST_Intersects(z.geom, b.geom)) AS buildings, count(*) AS diagnoses, count(e.construction_year) AS dated FROM energy_diagnosis e LEFT JOIN building b ON b.rnb_id = e.rnb_id LEFT JOIN address a ON a.id = e.address_id JOIN iris_zone z ON z.code = '310440103' AND ST_Intersects(z.geom, COALESCE(b.geom, a.geom))" --expect-text '"buildings":"953","diagnoses":"512","dated":"355"' --feature neighbourhood-map --path centre-ancien.json`. It returns the totals of the sheet.
- **Second view of the labels.** Run `verify db "SELECT count(*) AS c_labels FROM energy_diagnosis e LEFT JOIN building b ON b.rnb_id = e.rnb_id LEFT JOIN address a ON a.id = e.address_id JOIN iris_zone z ON z.code = '310440103' AND ST_Intersects(z.geom, COALESCE(b.geom, a.geom)) WHERE e.energy_label = 'C'" --expect-text '"c_labels":"236"' --feature neighbourhood-map --path centre-ancien-c.json`, then `verify http GET /neighbourhoods/310440103 --service api --expect-status 200 --expect-text '{"label":"C","count":236}' --feature neighbourhood-map --path centre-ancien-api.json`. Both count 236 `C` labels, as the `C` row of the sheet shows (`236 (46 %)`).
- **Reload the link.** Run `verify journey --feature neighbourhood-map 'goto --url /?quartier=310440103#13/43.6123/1.4948' 'expect-map-idle --role region --name "Carte de France"' 'expect-visible --role region --name "Quartier sélectionné"' 'expect-visible --role heading --name "Centre Ancien"' 'expect-text --text "953 bâtiments"' 'expect-painted --role region --name "Carte de France" --path reloaded.png' 'click --role button --name "Fermer"' 'expect-url --url /#13/43.6123/1.4948'`. It passes: the link reopens the sheet, and closing it removes the neighbourhood from the URL.
- **A neighbourhood of Pechbusque.** Run `verify journey --feature neighbourhood-map 'goto --url /#13/43.5265/1.458' 'expect-map-idle --role region --name "Carte de France"' 'click-map --lon 1.458066 --lat 43.526542 --role region --name "Carte de France"' 'expect-visible --role heading --name "Pechbusque"' 'expect-text --text "Pechbusque · IRIS 314110000"' 'expect-text --text "634 bâtiments"' 'expect-text --text "(sur 111 DPE)"' 'expect-painted --role region --name "Carte de France" --path pechbusque.png'`. It passes.
- **Second view of Pechbusque.** Run `verify db "SELECT (SELECT count(*) FROM building b JOIN iris_zone z ON z.code = '314110000' AND ST_Intersects(z.geom, b.geom)) AS buildings, count(*) AS diagnoses FROM energy_diagnosis e LEFT JOIN building b ON b.rnb_id = e.rnb_id LEFT JOIN address a ON a.id = e.address_id JOIN iris_zone z ON z.code = '314110000' AND ST_Intersects(z.geom, COALESCE(b.geom, a.geom))" --expect-text '"buildings":"634","diagnoses":"111"' --feature neighbourhood-map --path pechbusque.json`. It returns the totals of the sheet.
- **Keyboard choice.** Run `verify journey --feature neighbourhood-map 'goto --url /#13/43.61/1.5' 'expect-map-idle --role region --name "Carte de France"' 'expect-visible --role navigation --name "Quartiers visibles"' 'fill --role searchbox --name "Rechercher une adresse" --value ""' 'press --key Tab' 'press --key Tab' 'press --key ArrowDown' 'press --key Enter' 'expect-visible --role heading --name "Centre Ancien"' 'expect-url --url /?quartier=310440103#13/43.61/1.5' 'expect-text --text "953 bâtiments"' 'expect-accessible' 'snapshot --path keyboard.aria.txt'`. It passes: a first Tab reaches the `Carte` link of the header, a second one enters the list on its first neighbourhood, the down arrow moves to the second, `Centre Ancien`, and Enter chooses it.
- **Back to the buildings from zoom 14.** Run `verify journey --feature neighbourhood-map 'goto --url /#13.5/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'expect-visible --role navigation --name "Quartiers visibles"' 'click --role button --name "Zoom in"' 'expect-map-idle --role region --name "Carte de France"' 'expect-no-text --text "Quartiers visibles"' 'click-map --lon 1.495622 --lat 43.614343 --role region --name "Carte de France"' 'expect-text --text "1K3ZEF251TEQ"'`. It passes: from zoom 14 the buildings are drawn and clickable again.
- **Tiles.** Run `verify http GET /tiles/iris_map/12/2065/1495 --expect-status 200 --feature neighbourhood-map --path tile.json`, then `verify http GET /tiles/property_sale/12/2065/1495 --expect-status 404 --feature neighbourhood-map --path refused-tile.json`. The outlines are served; the other tables of the tile server are not.
- **Code refused.** Run `verify http GET /neighbourhoods/abc --service api --expect-status 400 --feature neighbourhood-map --path refused.json`. The status is `400`.
- **Unknown neighbourhood in a link.** Run `verify journey --feature neighbourhood-map 'goto --url /?quartier=310449999#13/43.61/1.5' 'expect-visible --role region --name "Quartier sélectionné"' 'expect-text --text "Quartier introuvable"' 'expect-no-text --text "indisponibles pour le moment"' 'expect-accessible'`. It passes: the link names no known neighbourhood.
- **API down.** Run `verify stop --service api`, then `verify journey --feature neighbourhood-map 'goto --url /#13/43.61/1.5' 'expect-map-idle --role region --name "Carte de France"' 'click --role button --name "Centre Ancien – Balma"' 'expect-text --text "Les informations de ce quartier sont indisponibles pour le moment."' 'expect-accessible'`. It passes. It stops the API, so it stays last.

## Gotchas

- Run `expect-map-idle` before `click-map` or the list: the outlines and the `Quartiers visibles` list come with the tiles.
- The outlines show from zoom 10 to below 14 only; `click-map` needs the position in the URL and an unrotated map.
- The `Quartiers visibles` list follows the view: what it holds depends on the position and the browser size. It is one Tab stop right after the search field; inside it, use the arrow keys.
- A diagnosis is placed at its building, or else at its address; diagnoses with neither are counted in no neighbourhood.
- After `verify stop --service api`, `verify doctor` reports the API as not running: that is expected until the next launch.
