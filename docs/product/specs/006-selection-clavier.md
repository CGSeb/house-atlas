# 006 · Sélection d'un bâtiment au clavier

Statut : fait
Dépend de : rien

## Objectif utilisateur

Sans souris, je peux consulter les bâtiments visibles sur la carte.

## Critères d'acceptation

- [x] Une liste accessible présente les bâtiments visibles à partir du zoom 16, avec un nombre limité d'éléments.
- [x] Choisir un bâtiment ouvre le panneau et le met en évidence sur la carte.
- [x] Fermer le panneau rend le focus à l'élément d'origine.
- [x] Le bâtiment sélectionné est aussi mis en évidence après un clic.

## Données

Vue `building_map` et entités rendues par la carte.

## Preuve attendue

Une fiche `verify` entièrement pilotée au clavier, avec `expect-accessible`.

## Hors périmètre

La navigation au clavier dans tout le fond de carte.
