# 0015 · La commune est l'union de ses IRIS

Statut : acceptée
Date : 2026-12-16

## Contexte

La commune devient une échelle du produit, au-dessus du quartier : la carte dessine son contour et une page donne ses chiffres, ses prix et ses loyers. Il faut un contour et une règle de rattachement des bâtiments, des DPE et des ventes. La base contient déjà les zones IRIS, qui découpent chaque commune sans trou ni chevauchement, mais aucun contour de commune.

## Décision

- Le contour d'une commune est l'union géométrique de ses zones IRIS, sans nouvelle source.
- Une commune existe dans le produit si elle a au moins un quartier dans la base ; son code est le code Insee porté par ses quartiers.
- Un bâtiment, un DPE ou une vente compte dans la commune s'il compte dans l'un de ses quartiers, avec les règles de rattachement des quartiers (ADR 0006), et n'y compte qu'une fois. Les chiffres de la commune sont donc, hors d'un point posé exactement sur une frontière entre deux quartiers, la somme de ceux de ses quartiers.
- Une vente que DVF attribue à la commune mais qui n'a ni position ni parcelle ne compte pas.

## Options écartées

- **Admin Express de l'IGN** : un contour officiel, mais une source de plus à télécharger et à tenir à jour, dont le tracé ne coïncide pas exactement avec celui des IRIS : la commune ne serait plus la somme de ses quartiers.
- **Le code commune de chaque donnée** (champ de DVF, du DPE, de l'adresse) : il ne suit pas le rattachement géographique des quartiers, et une même donnée pourrait compter dans un quartier sans compter dans sa commune.

## Conséquences

- La commune et ses quartiers donnent des chiffres cohérents, sans source à ajouter.
- Le contour suit la précision des IRIS ; les arrondissements de Paris, Lyon et Marseille ne sont pas traités.
- Le contour est calculé à la lecture : sur un territoire plus grand que le pilote, il faudra le précalculer.
