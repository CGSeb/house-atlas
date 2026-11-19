# 006 · Sélection d'un bâtiment au clavier

Statut : fait
Dépend de : rien
Vérifiée : 2026-11-19

## Objectif utilisateur

Sans souris, je peux consulter les bâtiments visibles sur la carte.

## Critères d'acceptation

- [x] Une liste accessible présente les bâtiments visibles à partir du zoom 16, avec un nombre limité d'éléments. Comme « Quartiers visibles », la liste « Bâtiments visibles » est affichée dans la colonne de droite (souris comprise), forme un seul arrêt de tabulation et se parcourt avec les flèches, Début et Fin. Elle donne au plus 20 bâtiments, les plus proches du centre de la carte (distance au sol), chacun nommé par son identifiant RNB et son étiquette énergie (« Bâtiment 1K3ZEF251TEQ, étiquette énergie D ») ; sans bâtiment dessiné, elle n'apparaît pas.
- [x] Choisir un bâtiment ouvre le panneau, lui donne le focus (même s'il était déjà ouvert sur ce bâtiment) et le met en évidence sur la carte.
- [x] Fermer le panneau, avec « Fermer » ou Échap, rend le focus à l'élément d'origine, ou à la carte si cet élément a quitté la page. Si la liste quitte la page alors qu'elle a le focus (dézoom sous 16), le focus va à la carte.
- [x] Le bâtiment sélectionné est aussi mis en évidence après un clic, et marqué comme actuel dans la liste.

## Données

Vue `building_map` et entités rendues par la carte.

## Preuve attendue

Une fiche `verify` entièrement pilotée au clavier, avec `expect-accessible`.

## Hors périmètre

La navigation au clavier dans tout le fond de carte.
