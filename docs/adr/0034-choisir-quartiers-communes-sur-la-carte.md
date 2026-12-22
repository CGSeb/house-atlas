# 0034 · Choisir les quartiers et les communes sur la carte

Statut : acceptée
Date : 2026-12-22

## Contexte

Le panneau de la carte donnait en-dessous du zoom 14 deux listes : « Communes visibles » et « Quartiers visibles », chacune un seul arrêt de tabulation peuplé de tous les lieux visibles à l’écran. La carte donne déjà ces lieux à choisir : la portion cliquable d’un quartier, la pastille d’une commune. Les listes dupliquaient ce choix, alourdissaient le panneau et obligeaient à charger des résumés qui ne servaient qu’elles ; le parcours clavier qu’elles offraient n’est pas attendu à ce niveau de zoom.

## Décision

En-dessous du zoom 14, le panneau sans sélection ne montre plus de liste : un message dit ce qui se choisit sur la carte (« Choisissez une commune sur la carte. », « Choisissez un quartier sur la carte. », « Choisissez un quartier ou une commune sur la carte. », « Zoomez sur le territoire couvert pour voir les quartiers et les communes. », et « Chargement de la carte… » pendant le premier dessin). Les listes « Communes visibles » et « Quartiers visibles » disparaissent, y compris de leur entrée clavier ; la liste accessible des bâtiments est conservée.

## Options écartées

- **Conserver les deux listes** : elles dupliquaient la carte d’un parcours parallèle plus long à parcourir ; le choix à la carte couvre déjà la souris et le tactile.
- **Fondre les deux listes en une seule** : le double emploi restait, sans besoin clavier identifié à ce niveau de zoom ; la décision se reprendra si un besoin réapparaît.

## Conséquences

En-dessous du zoom 14, plus d’entrée clavier pour choisir un quartier ou une commune : le parcours clavier de la carte passe par la liste des bâtiments. Le panneau sans sélection devient un message ; la sélection garde son panneau, et la fermeture rend le focus à l’élément d’origine s’il existe encore, sinon à la carte.

## Sources

[#300](https://github.com/CGSeb/house-atlas/issues/300), qui remplace l’[ADR 0026](0026-carte-au-clavier.md) pour ces deux listes ; voir aussi [#30](https://github.com/CGSeb/house-atlas/issues/30), [#74](https://github.com/CGSeb/house-atlas/issues/74) et [#199](https://github.com/CGSeb/house-atlas/issues/199).
