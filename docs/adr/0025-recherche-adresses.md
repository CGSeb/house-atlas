# 0025 · Limiter la recherche aux adresses du territoire chargé

Statut : acceptée
Date : 2026-12-21

## Contexte

Une recherche peut aboutir à une fiche même quand aucun bâtiment n’est connu. Le périmètre de la recherche doit donc suivre celui des adresses disponibles.

## Décision

L’API cherche dans les adresses de la Base Adresse Nationale (BAN) chargées par le pipeline. Elle consulte séparément les liens avec les bâtiments. L’identifiant BAN reste la clé de la fiche, conformément à l’[ADR 0007](0007-identifiants-nationaux.md).

## Options écartées

Interroger un géocodeur national à chaque saisie donnerait des suggestions hors du territoire que le site peut décrire. Exiger un bâtiment éliminerait aussi des adresses valides.

## Conséquences

Étendre la recherche à une commune demande de charger ses adresses. Une recherche infructueuse ne prouve rien sur l’existence d’une adresse en France.

## Sources

[#25](https://github.com/CGSeb/house-atlas/issues/25), [#26](https://github.com/CGSeb/house-atlas/issues/26), [#335](https://github.com/CGSeb/house-atlas/issues/335) · [Spec 001 archivée](https://github.com/CGSeb/house-atlas/blob/4f3542a8ed6d09c4095a74193e3fc2436d279a5e/docs/product/specs/001-recherche-adresse.md)
