# 003 · Statistiques de quartier

Statut : prêt
Dépend de : rien

## Objectif utilisateur

Je situe un quartier : son parc de logements, son âge et sa performance énergétique.

## Critères d'acceptation

- [ ] Une page de quartier existe pour chaque zone IRIS chargée.
- [ ] Elle montre le nombre de bâtiments, la répartition des étiquettes DPE et la répartition par période de construction.
- [ ] Chaque chiffre indique le nombre de DPE sur lequel il repose.
- [ ] Un quartier sans DPE l'annonce clairement.
- [ ] Les graphiques ont une alternative textuelle accessible.

## Données

Tables `iris_zone`, `building` et `energy_diagnosis`, agrégées par IRIS.

## Preuve attendue

Une fiche `verify` sur un quartier de Balma et un quartier de Pechbusque, avec totaux recoupés par `verify db`.

## Hors périmètre

Les prix, traités par la spec 004, et les comparaisons entre communes.
