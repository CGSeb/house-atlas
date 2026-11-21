# Address search

A search field in the header of every page finds the addresses of the loaded territory. From 3 characters it proposes up to 8 addresses, without regard to accents or capitals. Choosing one, with the keyboard or the mouse, centers the map on it, updates the position in the URL and opens the panel of the building it belongs to. Clicking a building on the map writes its address in the field. On a dwelling sheet, choosing an address opens its sheet instead (see the `site-header` sheet).

## Sub-features

- `search-field` shows the `Rechercher une adresse` search field on the home page.
- `search-suggestions` proposes addresses from 3 characters, and none below.
- `search-abbreviation` reads `st` and `ste` as `saint` and `sainte`, and `chemin` as the stored `che`.
- `search-house-number` reads a leading number as the house number, glued to its suffix or not (`2bis`).
- `search-keyboard` walks through the suggestions with the arrow keys and chooses one with Enter; Enter in the field chooses the first one.
- `search-position` centers the map on the chosen address, at zoom 18, and writes it in the URL.
- `search-building` opens the `Bâtiment sélectionné` panel of the building the chosen address belongs to; an address without building closes it and opens the `Adresse sélectionnée` panel instead, which leads to the sheet of the address.
- `search-no-result` says `Aucune adresse trouvée` when nothing matches.
- `search-error` explains that the search is unavailable when the API fails, and leaves the map usable.

## How to get to it (user POV)

- Open the home page: the field sits in the header, right of `House Atlas`. On a phone, the `Rechercher une adresse` magnifier opens it full screen.
- Press Tab twice from the top of the page, past the `House Atlas` link of the header, to reach the field with the keyboard.

## Driving it with verify

Preconditions:

- `verify launch --dataset pilot`. Add `--offline-basemap` to run without the IGN base map. The last recipe stops the API, so it stays last.

States to exercise:

- Fewer than 3 characters: no suggestion.
- Suggestions, walked through with the keyboard.
- No result.
- Error: the API is stopped.
- Loading: too short to catch in the real app, covered by the front tests.

- **Suggestions from 3 characters.** Run `verify journey --feature address-search 'goto --url /' 'expect-visible --role searchbox --name "Rechercher une adresse"' 'fill --role searchbox --name "Rechercher une adresse" --value "aco"' 'expect-visible --role button --name "2 Rue des Açores, 31130 Balma"' 'expect-accessible' 'snapshot --path suggestions.aria.txt' 'screenshot --path suggestions.png' 'fill --role searchbox --name "Rechercher une adresse" --value "ac"' 'expect-no-text --text "Rue des Açores"'`. It passes: `aco` finds `Açores`, and the list goes away below 3 characters.
- **Keyboard choice and position.** Run `verify journey --feature address-search 'goto --url /' 'fill --role searchbox --name "Rechercher une adresse" --value "aco"' 'expect-visible --role button --name "2 Rue des Açores, 31130 Balma"' 'press --key ArrowDown' 'press --key ArrowDown' 'press --key Enter' 'expect-url --url /#18/43.61037/1.49378' 'expect-map-idle --role region --name "Carte de France"' 'expect-no-text --text "1 Rue des Açores"' 'expect-value --role searchbox --name "Rechercher une adresse" --value "2 Rue des Açores, 31130 Balma"' 'expect-visible --role region --name "Bâtiment sélectionné"' 'expect-text --text "RACXED55BWZ2"' 'snapshot --path chosen.aria.txt' 'expect-painted --role region --name "Carte de France" --path chosen.png'`. It passes: the second suggestion is chosen, the URL holds its position, and the panel shows its building.
- **Second view of the building.** Run `verify db "SELECT rnb_id FROM building_address WHERE address_id = '31044_0010_00002'" --expect-text '"rnb_id":"RACXED55BWZ2"' --feature address-search --path chosen-building.json`. It returns the building of the panel.
- **Address without building.** Run `verify journey --feature address-search 'goto --url /' 'fill --role searchbox --name "Rechercher une adresse" --value "aco"' 'expect-visible --role button --name "2 Rue des Açores, 31130 Balma"' 'press --key Enter' 'expect-text --text "Identifiant RNB"' 'fill --role searchbox --name "Rechercher une adresse" --value "4 allees de gramont"' 'expect-visible --role button --name "4 Allées de Gramont, 31130 Balma"' 'press --key Enter' 'expect-value --role searchbox --name "Rechercher une adresse" --value "4 Allées de Gramont, 31130 Balma"' 'expect-no-text --text "Identifiant RNB"'`. It passes: the address has no building, so the building panel closes.
- **Second view of the missing building.** Run `verify db "SELECT count(*) AS buildings FROM building_address WHERE address_id = '31044_0418_00004'" --expect-text '"buildings":"0"' --feature address-search --path no-building.json`. It returns `0`.
- **Second view of the position.** Run `verify db "SELECT round(ST_Y(geom)::numeric, 5) AS lat, round(ST_X(geom)::numeric, 5) AS lon FROM address WHERE id = '31044_0010_00002'" --expect-text '"lat":"43.61037","lon":"1.49378"' --feature address-search --path chosen.json`. It returns the position of the URL.
- **Exact house number first.** Run `verify http GET '/addresses/search?q=12%20rue%20floreal' --service api --expect-status 200 --expect-text '"suggestions":[{"id":"31044_0329_00012","label":"12 Rue Floréal, 31130 Balma"' --feature address-search --path floreal.json`. It passes without the accent of `Floréal`.
- **Abbreviation.** Run `verify http GET '/addresses/search?q=rue%20st%20jean' --service api --expect-status 200 --expect-text 'Rue Saint-Jean' --feature address-search --path abbreviation.json`. `st` finds `Saint`.
- **Full street type.** Run `verify http GET '/addresses/search?q=chemin%20de%20la%20bordette' --service api --expect-status 200 --expect-text 'Che de la Bordette' --feature address-search --path street-type.json`. `chemin` finds the street stored as `Che`.
- **Number glued to its suffix.** Run `verify http GET '/addresses/search?q=2bis%20rue%20saint%20jean' --service api --expect-status 200 --expect-text '2 bis Rue Saint-Jean' --feature address-search --path suffix.json`. `2bis` finds `2 bis`.
- **Unknown house number.** Run `verify http GET '/addresses/search?q=31%20rue%20floreal' --service api --expect-status 200 --expect-text '{"suggestions":[]}' --feature address-search --path unknown-number.json`. `31` does not match the postcode `31130`.
- **Postcode and city.** Run `verify http GET '/addresses/search?q=31130%20balma' --service api --expect-status 200 --expect-text '31130 Balma' --feature address-search --path postcode.json`. A postcode is not read as a house number.
- **Query refused.** Run `verify http GET '/addresses/search?q=ab' --service api --expect-status 400 --feature address-search --path too-short.json`. The status is `400`.
- **No result.** Run `verify journey --feature address-search 'goto --url /' 'fill --role searchbox --name "Rechercher une adresse" --value "zzzz introuvable"' 'expect-text --text "Aucune adresse trouvée"' 'expect-accessible' 'screenshot --path no-result.png'`. It passes.
- **API down.** Run `verify stop --service api`, then `verify journey --feature address-search 'goto --url /#10/43.6/1.45' 'expect-map-idle --role region --name "Carte de France"' 'fill --role searchbox --name "Rechercher une adresse" --value "balma"' 'expect-text --text "est indisponible pour le moment"' 'expect-accessible' 'screenshot --path api-down.png' 'click --role button --name "Zoom in"' 'expect-map-idle --role region --name "Carte de France"' 'expect-map-view --min-zoom 10.9'`. It passes: the message shows and the map still zooms.

## Gotchas

- The suggestions live in the page: use `verify journey`, not separate `verify browser` calls.
- `press` acts on the focused element: `fill` puts the focus in the field, the first `ArrowDown` moves it to the first suggestion.
- Wait for a suggestion with `expect-visible` before pressing an arrow key: the search starts when the typing pauses.
- Steps of a journey are wrapped in single quotes: avoid names holding an apostrophe, such as `Passage d'Aufrery`.
- After `verify stop --service api`, `verify doctor` reports the API as not running: that is expected until the next launch.
