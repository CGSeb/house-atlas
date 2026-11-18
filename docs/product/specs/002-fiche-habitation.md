# 002 · Fiche habitation

Statut : prêt
Dépend de : 001

## Objectif utilisateur

Depuis une adresse, je comprends en une page ce que les données publiques disent de cette habitation et de son bâtiment.

## Critères d'acceptation

- [ ] Une fiche s'ouvre depuis la recherche et depuis un bâtiment de la carte, avec une URL partageable.
- [ ] Elle montre l'adresse, l'année de construction, le type de bâtiment, la surface du dernier DPE et les étiquettes énergie et climat.
- [ ] Elle montre la parcelle et le quartier IRIS de l'adresse.
- [ ] Chaque bloc nomme sa source ; une donnée absente est annoncée comme absente.
- [ ] Une adresse inconnue affiche une page « Adresse introuvable ».
- [ ] La page n'est pas indexée et ne montre aucune vente individuelle.

## Données

Tables `address`, `building`, `building_address`, `energy_diagnosis`, `parcel` et `iris_zone`.

## Preuve attendue

Une fiche `verify` avec une adresse complète, une adresse sans DPE et une adresse inconnue, chaque valeur étant recoupée avec `verify db`.

## Hors périmètre

L'estimation de prix, le calcul de DPE et les comparaisons entre habitations.
