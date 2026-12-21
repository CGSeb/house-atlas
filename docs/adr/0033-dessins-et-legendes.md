# 0033 · Partager les mêmes légendes entre dessin et liste accessible

Statut : acceptée
Date : 2026-12-21

## Contexte

Les rubriques de la fiche utilisent des coupes et des façades. Un dessin peut évoquer un plan réel, et la place disponible pour ses légendes dépend de l’écran.

## Décision

Le dessin illustre la rubrique. Les valeurs et leurs explications appartiennent aux légendes. Un composant commun utilise la même série de légendes pour les boutons sur le dessin et la liste numérotée du téléphone. Il gère le choix, le clavier et l’annonce du changement demandé par la personne.

## Options écartées

Inscrire les valeurs dans l’illustration obligerait à les reproduire pour le clavier et le téléphone, avec un risque de divergence.

## Conséquences

Chaque rubrique fournit son illustration et ses données. La sélection reste compréhensible sans interpréter la géométrie du dessin. Les règles de présentation sont dans la [direction de design](../product/design.md).

## Sources

[#202](https://github.com/CGSeb/house-atlas/issues/202), [#203](https://github.com/CGSeb/house-atlas/issues/203), [#215](https://github.com/CGSeb/house-atlas/issues/215), [#221](https://github.com/CGSeb/house-atlas/issues/221)
