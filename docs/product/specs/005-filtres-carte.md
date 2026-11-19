# 005 · Filtres de la carte

Statut : fait
Dépend de : rien

## Objectif utilisateur

Je repère sur la carte les bâtiments qui m'intéressent selon leur énergie ou leur âge.

## Critères d'acceptation

- [x] Une légende explique les couleurs des étiquettes DPE et le gris des bâtiments sans DPE.
- [x] Je peux filtrer par étiquette et par période de construction.
- [x] Les filtres actifs sont dans l'URL et survivent au rechargement.
- [x] Les filtres et la légende se pilotent au clavier.

## Données

Vue `building_map`, servie en tuiles par Martin.

## Preuve attendue

Une fiche `verify` qui applique un filtre, recharge la page et vérifie qu'un bâtiment exclu n'est plus sélectionnable.

## Hors périmètre

Les couches de ventes individuelles, interdites, et les couches de risques.
