# 0026 · Parcourir la carte au clavier par des listes

Statut : remplacée par 0034
Date : 2026-12-21

## Contexte

Une personne qui ne peut pas cliquer sur un contour doit pouvoir choisir le même objet et ouvrir le même panneau. Une vue dense contient des centaines de bâtiments.

## Décision

Les listes du panneau donnent accès aux objets visibles. Au zoom 16 ou plus, la liste des bâtiments propose jusqu’à 20 bâtiments dessinés, par distance croissante au centre. Elle occupe un seul arrêt de tabulation et se parcourt avec les flèches. Clic et clavier partagent la sélection.

## Options écartées

Un arrêt de tabulation par bâtiment obligerait à traverser toute la carte pour atteindre les commandes suivantes.

## Conséquences

Déplacer le centre permet d’atteindre d’autres bâtiments. À la fermeture du panneau, le focus revient à la commande d’origine ou à la carte si cette commande a disparu.

## Sources

[#30](https://github.com/CGSeb/house-atlas/issues/30), [#74](https://github.com/CGSeb/house-atlas/issues/74), [#199](https://github.com/CGSeb/house-atlas/issues/199) · [Spec 006 archivée](https://github.com/CGSeb/house-atlas/blob/4f3542a8ed6d09c4095a74193e3fc2436d279a5e/docs/product/specs/006-selection-clavier.md)
