# Common header and visual foundation

Every page, the map as well as a dwelling sheet, opens with the same header: the `House Atlas` link back to `/`, the `Rechercher une adresse` search field and a `Carte` link. On a phone (under 720 px wide), the header keeps `House Atlas` and `Carte` and replaces the field with a `Rechercher une adresse` magnifier button, which opens the search full screen; Escape or `Fermer` closes it and gives the focus back to the magnifier. On the map, choosing a suggestion keeps the address search behavior (the map centers on it and opens its panel); on any other page, it opens the sheet of the address. The pages share one set of colors, light or dark as the system asks, and the panels close with a `Fermer` button.

## Sub-features

- `header-map` shows the header on the map, with `House Atlas` as the page's level-1 heading.
- `header-sheet` shows the same header on a dwelling sheet.
- `header-sheet-search` opens the sheet of the address chosen in the header of a sheet.
- `header-links` leads back to the map through `House Atlas` and `Carte`.
- `header-phone` replaces the field with the `Rechercher une adresse` magnifier under 720 px, opens the search full screen as a modal dialog (the rest of the page is inert), closes it with Escape (even while suggestions are listed) or `Fermer` and gives the focus back to the magnifier, also after an address is chosen.
- `header-phone-map` keeps the map behavior when an address is chosen in the full-screen search of the map.
- `theme-dark` follows the dark setting of the system, with contrasts that pass axe.

## How to get to it (user POV)

- Open the home page `/`, or any dwelling sheet such as `/habitations/31044_0329_00018`.
- On a phone, press the magnifier at the right of the header.

## Driving it with verify

Preconditions:

- `verify launch --dataset pilot`. Add `--offline-basemap` to run without the IGN base map.

States to exercise:

- Desktop: the field in the header, on the map and on a sheet.
- Phone: the magnifier, the full-screen search open, then closed by Escape and by `Fermer`.
- Light and dark themes.

- **On the map.** Run `verify journey --feature site-header 'goto --url /' 'expect-visible --role heading --name "House Atlas"' 'expect-visible --role link --name "House Atlas"' 'expect-visible --role searchbox --name "Rechercher une adresse"' 'expect-visible --role link --name "Carte"' 'expect-no-text --text "API ok"' 'expect-accessible' 'snapshot --path map-header.aria.txt' 'screenshot --path map-header.png'`. It passes: `map-header.png` shows the brand on the left, the field, then `Carte`.
- **On a sheet, the search opens a sheet.** Run `verify journey --feature site-header 'goto --url /habitations/31044_0329_00018' 'expect-visible --role heading --name "18 Rue Floréal, 31130 Balma"' 'expect-visible --role link --name "House Atlas"' 'expect-visible --role link --name "Carte"' 'expect-accessible' 'screenshot --path sheet-header.png' 'fill --role searchbox --name "Rechercher une adresse" --value "aco"' 'click --role button --name "2 Rue des Açores, 31130 Balma"' 'expect-url --url /habitations/31044_0010_00002' 'expect-visible --role heading --name "2 Rue des Açores, 31130 Balma"'`. It passes: the chosen address opens its own sheet.
- **Back to the map.** Run `verify journey --feature site-header 'goto --url /habitations/31044_0329_00018' 'click --role link --name "Carte"' 'expect-visible --role region --name "Carte de France"' 'goto --url /habitations/31044_0329_00018' 'click --role link --name "House Atlas"' 'expect-visible --role region --name "Carte de France"'`. It passes.
- **Phone, on the map.** Run `verify journey --feature site-header --viewport 390x844 'goto --url /' 'expect-visible --role link --name "House Atlas"' 'expect-visible --role link --name "Carte"' 'expect-accessible' 'screenshot --path phone-map-header.png' 'click --role button --name "Rechercher une adresse"' 'expect-visible --role dialog --name "Rechercher une adresse"' 'expect-visible --role button --name "Fermer"' 'screenshot --path phone-search-open.png' 'press --key Escape' 'expect-no-text --text "Fermer"' 'press --key Enter' 'expect-visible --role dialog --name "Rechercher une adresse"' 'click --role button --name "Fermer"' 'expect-no-text --text "Fermer"' 'press --key Enter' 'fill --role searchbox --name "Rechercher une adresse" --value "aco"' 'click --role button --name "2 Rue des Açores, 31130 Balma"' 'expect-url --url /#18/43.61037/1.49378' 'expect-visible --role region --name "Bâtiment sélectionné"' 'screenshot --path phone-map-chosen.png' 'press --key Enter' 'expect-visible --role dialog --name "Rechercher une adresse"' 'press --key Escape' 'click --role button --name "Fermer"' 'expect-no-text --text "Identifiant RNB"' 'press --key Enter' 'expect-visible --role dialog --name "Rechercher une adresse"'`. It passes: Escape and `Fermer` close the search and Enter reopens it, which proves the focus went back to the magnifier; the chosen address centers the map and opens its building, and the focus is on the magnifier both after the choice and after the building panel closes.
- **Phone, on a sheet.** Run `verify journey --feature site-header --viewport 390x844 'goto --url /habitations/31044_0329_00018' 'expect-visible --role link --name "Carte"' 'screenshot --path phone-sheet-header.png' 'click --role button --name "Rechercher une adresse"' 'fill --role searchbox --name "Rechercher une adresse" --value "aco"' 'click --role button --name "2 Rue des Açores, 31130 Balma"' 'expect-url --url /habitations/31044_0010_00002' 'expect-visible --role heading --name "2 Rue des Açores, 31130 Balma"'`. It passes.
- **Dark theme.** Run `verify journey --feature site-header --color-scheme dark 'goto --url /habitations/31044_0329_00018' 'expect-visible --role heading --name "18 Rue Floréal, 31130 Balma"' 'expect-accessible' 'screenshot --path sheet-dark.png' 'goto --url /' 'expect-visible --role searchbox --name "Rechercher une adresse"' 'expect-accessible' 'screenshot --path map-dark.png'`. It passes: both pages use the dark tokens and keep their contrasts.
- **Panels close with a button.** Run `verify journey --feature site-header 'goto --url /' 'fill --role searchbox --name "Rechercher une adresse" --value "aco"' 'click --role button --name "2 Rue des Açores, 31130 Balma"' 'expect-visible --role region --name "Bâtiment sélectionné"' 'expect-accessible' 'click --role button --name "Fermer"' 'expect-no-text --text "Identifiant RNB"'`. It passes.

## Gotchas

- The phone layout starts under 720 px: drive it with `--viewport 390x844`. At that width the search field is hidden until the magnifier opens it, so `fill` on the field needs the magnifier first.
- `expect-no-text --text "Fermer"` only proves the search closed when no panel is open on the map.
- The theme follows the system: pass `--color-scheme dark` to see the dark one; there is no switch in the page.
