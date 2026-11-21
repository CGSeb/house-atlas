# Neighbourhood prices

The `Quartier sélectionné` sheet opens with a `Prix` block, right under the neighbourhood's name and before its DPE: the median price per square metre of the houses (`Maisons`), then of the apartments (`Appartements`), over the 5 calendar years of the DVF sales, each with its number of sales (`4 070 €/m², sur 41 ventes`), and under it a table by year (`Année`, `Prix médian au m²`, `Ventes`). A type, or a year, of fewer than 5 sales shows `Données insuffisantes` instead of its figures; when a single year of a type is hidden, the shown year with the fewest sales is hidden too, so that no hidden figure can be worked out. No sale of its own ever leaves the API.

## Sub-features

- `prices-shown` gives, for each type of at least 5 sales, `<price> €/m², sur <n> ventes`, the median rounded to ten euros, and the table of its years, oldest first.
- `prices-definition` explains under the `Prix` title: `Prix médian : la moitié des ventes s’est faite au-dessus, l’autre en dessous.`
- `prices-insufficient` says `Données insuffisantes : moins de 5 ventes sur la période.` for a type of fewer than 5 sales, without figures or table.
- `prices-year-hidden` shows `Données insuffisantes` on a year of fewer than 5 sales, and on the year that would give it away.
- `prices-source` ends the block with `Source : DVF (Demandes de valeurs foncières), DGFiP, ventes de 2021 à 2025.`
- `prices-unavailable` says `Les prix de ce quartier sont indisponibles pour le moment.` when only the prices fail; the rest of the sheet shows.
- `prices-aggregates-only` answers aggregates only: no sale, parcel, exact date or coordinate.

## How to get to it (user POV)

- Open a neighbourhood from the map or the `Quartiers visibles` list (see the `Neighbourhoods on the map` sheet).
- Open a shared link such as `/?quartier=310440102#13/43.61/1.5`.

## Driving it with verify

Preconditions:

- `verify launch --dataset pilot`. Add `--offline-basemap` to run without the IGN base map.

States to exercise:

- Both types shown, with two hidden years of houses in La Plaine (310440102): 2024 has 4 sales, and 2023, the shown year with the fewest sales, is hidden with it.
- Apartments under the threshold in Pechbusque (314110000).
- An unknown IRIS code: the prices answer 404, and the sheet says `Quartier introuvable`.
- Prices failing while the rest of the sheet answers: the page's requests for the prices are failed with `--fail-request`.

- **A neighbourhood with both types and hidden years.** Run `verify journey --feature neighbourhood-prices 'goto --url /?quartier=310440102#13/43.61/1.5' 'expect-visible --role region --name "Quartier sélectionné"' 'expect-visible --role heading --name "La Plaine"' 'expect-visible --role region --name "Prix"' 'expect-text --text "Prix médian : la moitié des ventes s’est faite au-dessus, l’autre en dessous."' 'expect-text --text "4 070 €/m², sur 41 ventes"' 'expect-text --text "3 480 €/m², sur 228 ventes"' 'expect-text --text "3 750 €/m²"' 'expect-text --text "Données insuffisantes"' 'expect-text --text "Source : DVF (Demandes de valeurs foncières), DGFiP, ventes de 2021 à 2025."' 'snapshot --path la-plaine.aria.txt' 'screenshot --path la-plaine.png' 'expect-accessible'`. It passes; `la-plaine.aria.txt` shows the rows `2023 Données insuffisantes` and `2024 Données insuffisantes` in the table of the houses, and the block comes before `481 bâtiments` and the DPE.
- **The years the API hides.** Run `verify http GET /neighbourhoods/310440102/prices --service api --expect-status 200 --expect-text '{"year":2022,"price":{"medianPricePerSqm":4520,"sales":9}},{"year":2023,"price":null},{"year":2024,"price":null}' --feature neighbourhood-prices --path la-plaine.json`. It passes: the API itself never sends a hidden figure.
- **Second view of the sales by year.** Run `verify db "SELECT extract(year FROM s.sold_on)::int AS year, count(*) AS sales FROM property_sale s LEFT JOIN parcel p ON s.geom IS NULL AND p.id = s.parcel_id JOIN iris_zone z ON z.code = '310440102' AND ST_Intersects(z.geom, COALESCE(s.geom, ST_PointOnSurface(p.geom))) WHERE s.property_type = 'Maison' AND s.nature IN ('Vente', 'Vente en l''état futur d''achèvement', 'Adjudication') AND s.sold_on >= '2021-01-01' AND s.price >= 1000 AND s.built_area >= 9 AND s.price / s.built_area BETWEEN 500 AND 20000 AND NOT EXISTS (SELECT 1 FROM property_sale o WHERE o.mutation_id = s.mutation_id AND o.line <> s.line AND o.property_type IN ('Maison', 'Appartement', 'Local industriel. commercial ou assimilé')) GROUP BY 1 ORDER BY 1" --expect-text '{"year":2023,"sales":"8"},{"year":2024,"sales":"4"}' --feature neighbourhood-prices --path la-plaine-years.json`. It returns 10, 9, 8, 4 and 10 house sales from 2021 to 2025: 41, as the sheet says; 2024 is under 5, and 2023 has the fewest of the others.
- **A type under the threshold.** Run `verify journey --feature neighbourhood-prices 'goto --url /#13/43.5265/1.458' 'expect-map-idle --role region --name "Carte de France"' 'click-map --lon 1.458066 --lat 43.526542 --role region --name "Carte de France"' 'expect-visible --role heading --name "Pechbusque"' 'expect-visible --role region --name "Prix"' 'expect-text --text "3 490 €/m², sur 21 ventes"' 'expect-text --text "Données insuffisantes : moins de 5 ventes sur la période."' 'snapshot --path pechbusque.aria.txt' 'screenshot --path pechbusque.png' 'expect-accessible'`. It passes: the houses have their price, the apartments none.
- **Prices failing alone.** Run `verify journey --feature neighbourhood-prices --fail-request '/neighbourhoods/*/prices' 'goto --url /?quartier=310440102#13/43.61/1.5' 'expect-visible --role region --name "Quartier sélectionné"' 'expect-visible --role heading --name "La Plaine"' 'expect-text --text "Les prix de ce quartier sont indisponibles pour le moment."' 'expect-no-text --text "4 070 €/m²"' 'expect-text --text "481 bâtiments"' 'expect-text --text "(sur 757 DPE)"' 'snapshot --path prices-failing.aria.txt' 'screenshot --path prices-failing.png' 'expect-accessible'`. It passes: the `Prix` block says the prices are unavailable, and the name, the buildings and the DPE of the sheet still show.
- **Unknown neighbourhood.** Run `verify http GET /neighbourhoods/310449999/prices --service api --expect-status 404 --feature neighbourhood-prices --path unknown.json`, then `verify journey --feature neighbourhood-prices 'goto --url /?quartier=310449999#13/43.61/1.5' 'expect-text --text "Quartier introuvable"' 'expect-no-text --text "Prix médian"'`. Both pass.
- **Code refused.** Run `verify http GET /neighbourhoods/abc/prices --service api --expect-status 400 --feature neighbourhood-prices --path refused.json`. The status is `400`.

## Gotchas

- Formatted prices use the French thousands separator, a narrow no-break space; `expect-text` matches it with a plain space.
- The period is the 5 calendar years ending with the latest sale of the whole table (2021 to 2025 on the pilot), the same for every neighbourhood.
- A sale lies at its own point, or else at a point of its parcel; a mutation of several dwellings, or with commercial premises, is not a sale here.
- `verify http` can only assert what a body contains: the absence of individual sales in the answers is proven by the API e2e tests.
