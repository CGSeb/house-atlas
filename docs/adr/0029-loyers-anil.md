# 0029 · Conserver les loyers de l’ANIL à l’échelle communale

Statut : acceptée
Date : 2026-12-21

## Contexte

La carte des loyers estime un loyer d’annonce charges comprises pour un logement type. L’ANIL peut regrouper des communes comparables lorsque les annonces locales sont rares.

## Décision

Les quartiers d’une commune partagent les mêmes estimations, distinctes pour les maisons et les appartements. On indique le recours aux communes voisines et on signale une estimation fragile en dessous de 30 annonces locales ou quand le coefficient de détermination du modèle est inférieur à 0,5.

## Options écartées

Ventiler les loyers entre IRIS inventerait des écarts. Calculer une évolution entre millésimes supposerait des estimations comparables, ce que l’ANIL exclut.

## Conséquences

Deux quartiers peuvent avoir des prix de vente différents et afficher le même loyer. Le montant ne décrit ni le bail en cours à une adresse ni le rendement d’un achat.

## Sources

[#58](https://github.com/CGSeb/house-atlas/issues/58), [#115](https://github.com/CGSeb/house-atlas/issues/115) · [Spec 009 archivée](https://github.com/CGSeb/house-atlas/blob/4f3542a8ed6d09c4095a74193e3fc2436d279a5e/docs/product/specs/009-loyers-quartier.md)
