# Dwelling sheet

Each address of the loaded territory has its own page, at a URL that can be shared (`/habitations/<address id>`). It shows the address, its building, the latest energy diagnosis (DPE) published for the address with its energy and climate labels, construction year, building type and living area, the cadastral parcels and the IRIS neighbourhood. Each block names its source, and a missing piece of data is said to be missing. The page is opened from the panel of a building or of an address chosen on the map, is never indexed and never shows a sale.

## Sub-features

- `sheet-from-search` opens the sheet of an address chosen in the search, through `Ouvrir la fiche` in the panel that opens.
- `sheet-from-map` opens the sheet of the first address of a building clicked on the map.
- `sheet-without-building` offers `Ouvrir la fiche` in the `Adresse sélectionnée` panel for an address that belongs to no building.
- `sheet-complete` shows the address, the RNB identifier, the energy and climate labels, construction year, building type, living area and date of the DPE, the parcel with its area, and the IRIS zone.
- `sheet-sources` names a source under each of the five blocks.
- `sheet-missing-data` says `Aucun DPE publié pour cette adresse`, and that no building, parcel or IRIS zone is known, when the data lacks them.
- `sheet-not-found` shows the `Adresse introuvable` page for an unknown address.
- `sheet-not-indexed` asks search engines not to index nor follow the page, and shows no price nor sale.

## How to get to it (user POV)

- Search an address on the home page, choose it, then follow `Ouvrir la fiche` in the panel.
- Click a building on the map, then follow `Ouvrir la fiche` in its panel.
- Open a shared link such as `/habitations/31044_0329_00018`.

## Driving it with verify

Preconditions:

- `verify launch --dataset pilot`. Add `--offline-basemap` to run without the IGN base map.

States to exercise:

- A complete address: 18 Rue Floréal, Balma (`31044_0329_00018`).
- An address without DPE: 14 Rue Floréal, Balma (`31044_0329_00014`), the first address of building `1K3ZEF251TEQ`.
- An address without building: 4 Allées de Gramont, Balma (`31044_0418_00004`).
- An unknown address: `31044_9999_99999`.
- Error: the API down is covered by the front tests (`Fiche indisponible`).

- **From the search.** Run `verify journey --feature dwelling-sheet 'goto --url /' 'fill --role searchbox --name "Rechercher une adresse" --value "18 rue floreal"' 'expect-visible --role button --name "18 Rue Floréal, 31130 Balma"' 'press --key Enter' 'expect-visible --role region --name "Bâtiment sélectionné"' 'click --role link --name "Ouvrir la fiche"' 'expect-url --url /habitations/31044_0329_00018' 'expect-visible --role heading --name "18 Rue Floréal, 31130 Balma"'`. It passes: the sheet of the chosen address opens at its own URL.
- **Complete address.** Run `verify journey --feature dwelling-sheet 'goto --url /habitations/31044_0329_00018' 'expect-visible --role heading --name "18 Rue Floréal, 31130 Balma"' 'expect-text --text "1K3ZEF251TEQ"' 'expect-text --text "Maison"' 'expect-text --text "2000"' 'expect-text --text "79,3 m²"' 'expect-text --text "18 avril 2023"' 'expect-text --text "Section CB, n° 555 (3 021 m²)"' 'expect-text --text "Le Château"' 'expect-text --text "310440104"' 'expect-text --text "Source : Base Adresse Nationale (BAN)"' 'expect-text --text "Source : Référentiel national des bâtiments (RNB)"' 'expect-text --text "Source : ADEME, base des DPE"' 'expect-text --text "Source : Plan cadastral de la DGFiP"' 'expect-text --text "Source : Insee, contours IRIS"' 'expect-no-text --text "€"' 'expect-no-text --text "Vente"' 'expect-accessible' 'snapshot --path complete.aria.txt' 'screenshot --path complete.png'`. It passes: every block shows its value and its source, and no price.
- **Second view of the diagnosis.** Run `verify db "SELECT energy_label, climate_label, building_type, construction_year, living_area, issued_on FROM energy_diagnosis WHERE address_id = '31044_0329_00018' ORDER BY issued_on DESC LIMIT 1" --expect-text '"energy_label":"D","climate_label":"D","building_type":"maison","construction_year":2000,"living_area":79.3' --feature dwelling-sheet --path diagnosis.json`. It returns the values of the sheet.
- **Second view of the building, parcel and IRIS.** Run `verify db "SELECT (SELECT rnb_id FROM building_address WHERE address_id = a.id) AS rnb_id, p.id AS parcel, p.area, i.code AS iris, i.name FROM address a JOIN parcel p ON p.id = ANY (a.parcel_ids) JOIN iris_zone i ON ST_Covers(i.geom, a.geom) WHERE a.id = '31044_0329_00018'" --expect-text '"rnb_id":"1K3ZEF251TEQ","parcel":"31044000CB0555","area":3021,"iris":"310440104","name":"Le Château"' --feature dwelling-sheet --path places.json`. It returns the building, the parcel and the IRIS zone of the sheet.
- **From the map, an address without DPE.** Run `verify journey --feature dwelling-sheet 'goto --url /#18/43.614343/1.495622' 'expect-map-idle --role region --name "Carte de France"' 'click-map --lon 1.495622 --lat 43.614343 --role region --name "Carte de France"' 'expect-text --text "1K3ZEF251TEQ"' 'click --role link --name "Ouvrir la fiche"' 'expect-url --url /habitations/31044_0329_00014' 'expect-visible --role heading --name "14 Rue Floréal, 31130 Balma"' 'expect-text --text "Aucun DPE publié pour cette adresse"' 'expect-text --text "1K3ZEF251TEQ"' 'expect-text --text "Le Château"' 'expect-accessible' 'snapshot --path without-dpe.aria.txt' 'screenshot --path without-dpe.png'`. It passes: the first address of the building opens, and its missing DPE is said.
- **Second view of the missing DPE.** Run `verify db "SELECT count(*) AS diagnoses FROM energy_diagnosis WHERE address_id = '31044_0329_00014'" --expect-text '"diagnoses":"0"' --feature dwelling-sheet --path without-dpe.json`. It returns `0`.
- **Address without building.** Run `verify journey --feature dwelling-sheet 'goto --url /' 'fill --role searchbox --name "Rechercher une adresse" --value "4 allees de gramont"' 'expect-visible --role button --name "4 Allées de Gramont, 31130 Balma"' 'press --key Enter' 'expect-visible --role region --name "Adresse sélectionnée"' 'expect-accessible' 'click --role link --name "Ouvrir la fiche"' 'expect-url --url /habitations/31044_0418_00004' 'expect-text --text "Aucun bâtiment n’est rattaché à cette adresse."' 'expect-accessible'`. It passes: the sheet opens and says the building is missing.
- **Not indexed.** Run `verify http GET /habitations/31044_0329_00018 --expect-status 200 --expect-text '<meta name="robots" content="noindex, nofollow"/>' --feature dwelling-sheet --path not-indexed.json`. The page asks search engines to stay away.
- **Unknown address.** Run `verify journey --feature dwelling-sheet 'goto --url /habitations/31044_9999_99999' 'expect-visible --role heading --name "Adresse introuvable"' 'expect-no-text --text "Chargement de la fiche"' 'expect-accessible' 'screenshot --path not-found.png'`. It passes.
- **Unknown address, not indexed either.** Run `verify http GET /habitations/31044_9999_99999 --expect-text 'content="noindex"' --feature dwelling-sheet --path not-found.json`. Next.js marks the not-found page `noindex`.
- **API contract.** Run `verify http GET /dwellings/31044_0329_00018 --service api --expect-status 200 --expect-text '"parcels":[{"id":"31044000CB0555","area":3021}],"iris":{"code":"310440104","name":"Le Château"}' --feature dwelling-sheet --path api.json`. The API gives the parcel and the IRIS zone of the sheet.

## Gotchas

- The sheet streams in after a `Chargement de la fiche…` placeholder, so the HTTP status of a page, an unknown address included, is `200`: check what the page shows, not its status.
- The panel lives in the page: open it and follow its link in one `verify journey`.
- The building panel shows the label of the building's latest DPE, which may belong to another of its addresses: the sheet of an address only shows the DPE published for that address.
- Wait for the suggestion with `expect-visible` before pressing Enter: the search starts when the typing pauses.
- Run `expect-map-idle` before `click-map`: a click before the tiles arrive selects nothing.
