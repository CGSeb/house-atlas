# Neighbourhood rents

The `Quartier sélectionné` sheet shows, right after its `Prix` block, a block titled with the neighbourhood's commune (`Loyers de la commune : Balma`): the estimated advertised rent per square metre of an apartment, then of a house, from the ANIL rent map of 2025, each with its 95 % range (`Appartement : 13,5 €/m² charges comprises (entre 11,7 et 15,6 €/m²)`). Under a type's line, a note says when its estimate comes from comparable nearby communes, then another when the estimate is fragile. The rents are those of the commune: every neighbourhood of a commune shows the same ones.

## Sub-features

- `rents-shown` gives the apartment then the house rent of the commune, each rounded to the tenth of a euro with a comma, with the bounds of its range.
- `rents-definition` explains under the title that the rent is an advertised one for an unfurnished dwelling let in the 3rd quarter of 2025, not the average rent of sitting tenants, and what the range means.
- `rents-nearby-communes` says `Estimé avec des communes voisines comparables, faute d’annonces suffisantes dans la commune.` under a type estimated on a group of communes.
- `rents-fragile` says `Estimation peu fiable : peu d’annonces dans cette commune.` (fewer than 30 listings in the commune) or `Estimation peu fiable : le modèle explique mal les loyers observés.` (adjusted R² under 0.5), after the scale note.
- `rents-missing` says `Aucune estimation de loyer pour cette commune.` for a commune absent from the rent map, and `Appartement : aucune estimation` or `Maison : aucune estimation` for a type it lacks.
- `rents-source` ends the block with the ANIL source line and the date the data was retrieved.
- `rents-unavailable` says `Les loyers de cette commune sont indisponibles pour le moment.` when only the rents fail; the rest of the sheet shows.

## How to get to it (user POV)

- Open a neighbourhood from the map or the `Quartiers visibles` list (see the `Neighbourhoods on the map` sheet).
- Open a shared link such as `/?quartier=310440102#13/43.61/1.5`.

## Driving it with verify

Preconditions:

- `verify launch --dataset pilot`. Add `--offline-basemap` to run without the IGN base map.

States to exercise:

- Estimates of the commune itself in La Plaine, Balma (310440102).
- Estimates from nearby communes, fragile for lack of listings, in Pechbusque (314110000).
- Rents failing while the rest of the sheet answers: the page's requests for the rents are failed with `--fail-request`.
- An unknown IRIS code: the rents answer 404, and the sheet says `Quartier introuvable`.

- **Rents of the commune.** Run `verify journey --feature neighbourhood-rents 'goto --url /?quartier=310440102#13/43.61/1.5' 'expect-visible --role heading --name "La Plaine"' 'expect-visible --role region --name "Prix"' 'expect-visible --role region --name "Loyers de la commune : Balma"' 'expect-text --text "Loyer d’annonce estimé pour un logement non meublé mis en location au 3e trimestre 2025 : ce n’est pas le loyer moyen des locataires en place. Dans 95 % des cas, le loyer réel du logement type est dans la fourchette indiquée."' 'expect-text --text "Appartement : 13,5 €/m² charges comprises (entre 11,7 et 15,6 €/m²)"' 'expect-text --text "Maison : 14,9 €/m² charges comprises (entre 11,4 et 19,5 €/m²)"' 'expect-no-text --text "Estimé avec des communes voisines"' 'expect-no-text --text "Estimation peu fiable"' 'expect-text --text "Source : Estimations ANIL, à partir des données du Groupe SeLoger et de leboncoin (carte des loyers 2025, ministère du Logement), données récupérées le 20/11/2026"' 'snapshot --path balma.aria.txt' 'screenshot --path balma.png' 'expect-accessible'`. It passes; `balma.aria.txt` shows the rents region right after the `Prix` region.
- **Second view of Balma's rents.** Run `verify db "SELECT property_type, round(rent_per_sqm::numeric, 1)::text AS rent, round(lower_per_sqm::numeric, 1)::text AS lower, round(upper_per_sqm::numeric, 1)::text AS upper, scale, listings, round(adjusted_r2::numeric, 2)::text AS r2 FROM commune_rent WHERE commune_code = '31044' ORDER BY property_type" --expect-text '{"property_type":"apartment","rent":"13.5","lower":"11.7","upper":"15.6","scale":"commune","listings":2253,"r2":"0.91"},{"property_type":"house","rent":"14.9","lower":"11.4","upper":"19.5","scale":"commune","listings":418,"r2":"0.74"}' --feature neighbourhood-rents --path balma-rents.json`. It passes: both estimates are of the commune, on at least 30 listings with an adjusted R² of at least 0.5, so no note follows them.
- **Rents from nearby communes, fragile.** Run `verify journey --feature neighbourhood-rents 'goto --url /?quartier=314110000#13/43.5265/1.458' 'expect-visible --role heading --name "Pechbusque"' 'expect-visible --role region --name "Loyers de la commune : Pechbusque"' 'expect-text --text "Appartement : 12,6 €/m² charges comprises (entre 10,8 et 14,7 €/m²)"' 'expect-text --text "Maison : 12,4 €/m² charges comprises (entre 9,1 et 16,8 €/m²)"' 'expect-text --text "Estimé avec des communes voisines comparables, faute d’annonces suffisantes dans la commune."' 'expect-text --text "Estimation peu fiable : peu d’annonces dans cette commune."' 'snapshot --path pechbusque.aria.txt' 'screenshot --path pechbusque.png' 'expect-accessible'`. It passes; `pechbusque.aria.txt` shows, under each type's line, the nearby communes note then the fragile one.
- **Second view of Pechbusque's rents.** Run `verify db "SELECT property_type, round(rent_per_sqm::numeric, 1)::text AS rent, round(lower_per_sqm::numeric, 1)::text AS lower, round(upper_per_sqm::numeric, 1)::text AS upper, scale, listings FROM commune_rent WHERE commune_code = '31411' ORDER BY property_type" --expect-text '{"property_type":"apartment","rent":"12.6","lower":"10.8","upper":"14.7","scale":"maille","listings":28},{"property_type":"house","rent":"12.4","lower":"9.1","upper":"16.8","scale":"maille","listings":11}' --feature neighbourhood-rents --path pechbusque-rents.json`. It passes: both estimates are made on a group of communes, with fewer than 30 listings in Pechbusque.
- **Rents failing alone.** Run `verify journey --feature neighbourhood-rents --fail-request '/neighbourhoods/*/rents' 'goto --url /?quartier=310440102#13/43.61/1.5' 'expect-visible --role heading --name "La Plaine"' 'expect-text --text "Les loyers de cette commune sont indisponibles pour le moment."' 'expect-no-text --text "13,5 €/m²"' 'expect-text --text "4 070 €/m², sur 41 ventes"' 'expect-text --text "481 bâtiments"' 'snapshot --path rents-failing.aria.txt' 'screenshot --path rents-failing.png' 'expect-accessible'`. It passes: the rents block says they are unavailable, and the prices, the buildings and the rest of the sheet still show.
- **Unknown neighbourhood.** Run `verify http GET /neighbourhoods/310449999/rents --service api --expect-status 404 --feature neighbourhood-rents --path unknown.json`, then `verify journey --feature neighbourhood-rents 'goto --url /?quartier=310449999#13/43.61/1.5' 'expect-text --text "Quartier introuvable"' 'expect-no-text --text "Loyers de la commune"'`. Both pass.

## Gotchas

- Both pilot communes are on the rent map for both types: a commune absent from it, or present for one type only, is proven by the API e2e tests and the front tests, not in the app.
- The rents are the commune's: every neighbourhood of Balma shows the same figures.
- The source date is the day the rent map was extracted into the pilot (`20/11/2026`); a new extract changes it.
