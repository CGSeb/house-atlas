# 0030 · Rattacher un DPE neuf à partir d’une voie sous conditions

Statut : acceptée
Date : 2026-12-21

## Contexte

Pour certains logements neufs, l’ADEME identifie seulement la voie, alors que le numéro figure dans le texte saisi. La voie elle-même peut être erronée.

## Décision

Quand l’identifiant BAN désigne seulement une voie, le pipeline lit le numéro initial et son éventuel suffixe. Il exige que l’adresse reconstruite existe dans l’extrait et qu’un mot significatif du nom de la voie concorde avec le texte saisi, avec une tolérance aux fautes de frappe. Cette règle précise l’[ADR 0007](0007-identifiants-nationaux.md).

## Options écartées

Faire confiance au seul numéro rattacherait par exemple « Allées de Gramont » à une adresse de la rue des Antilles. Ignorer toutes les voies incomplètes écarterait des diagnostics vérifiables.

## Conséquences

Le diagnostic rejoint la fiche et peut compter dans les statistiques du quartier. Ce rapprochement ne crée aucun lien avec un bâtiment pour le colorer sur la carte. Les DPE de logements existants gardent leur règle.

## Sources

[#70](https://github.com/CGSeb/house-atlas/issues/70) · [Spec 011 archivée](https://github.com/CGSeb/house-atlas/blob/4f3542a8ed6d09c4095a74193e3fc2436d279a5e/docs/product/specs/011-rattachement-dpe-neufs.md)
