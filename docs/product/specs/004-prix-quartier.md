# 004 · Prix du quartier

Statut : prêt
Dépend de : 003

## Objectif utilisateur

Je connais l'ordre de grandeur des prix d'un quartier, sans voir les ventes de mes voisins.

## Critères d'acceptation

- [ ] La page de quartier montre d'abord le prix médian au m² par type de bien (maison, appartement) sur les 5 dernières années disponibles, avec le nombre de ventes.
- [ ] Un groupe de moins de 11 ventes affiche « Données insuffisantes », sans aucun chiffre ni nombre exact de ventes.
- [ ] Le détail par année n'apparaît que pour les années d'au moins 11 ventes.
- [ ] Si une seule année est masquée, au moins une autre l'est aussi, de sorte qu'aucune valeur masquée ne se déduise du total ou des autres années.
- [ ] Aucune réponse de l'API ne contient de vente, de parcelle, de date exacte ou de coordonnée de vente.
- [ ] La source DVF et sa période sont indiquées.
- [ ] Le code qui lit les ventes reste dans `apps/api/src/neighbourhood-prices`.

## Données

Table `property_sale`, jointe à `parcel` et `iris_zone`, limitée aux ventes de biens bâtis avec un prix et une surface exploitables.

## Preuve attendue

Une fiche `verify` avec un groupe affiché et un groupe sous le seuil, et des tests e2e de l'API qui vérifient l'absence de donnée individuelle et le masquage complémentaire des années.

## Hors périmètre

Toute liste ou carte de ventes individuelles, et l'estimation d'un bien.
