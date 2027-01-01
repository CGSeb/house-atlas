# 0006 · Le quartier est la zone IRIS de l'Insee

Statut : acceptée
Date : 2026-11-18

## Contexte

Le produit parle de « quartier » : la carte passe des bâtiments aux quartiers, et un quartier a ses statistiques, ses prix et ses loyers. Il faut un découpage officiel, stable, qui couvre tout le territoire et que d'autres sources utilisent déjà.

## Décision

- Un quartier est une zone IRIS de l'Insee : environ 2 000 habitants, une commune non découpée formant une seule zone.
- Une donnée ponctuelle (DPE, vente, bâtiment) est rattachée au quartier qui contient son point : celui de son bâtiment, sinon de son adresse ou de sa parcelle.
- Le quartier est une vue de la carte, entre les zooms 10 et 14, avec sa fiche dans un panneau.

## Options écartées

- **Les quartiers administratifs des villes** : ils n'existent pas partout et n'ont pas de format commun.
- **Un carroyage (carreaux de 200 m)** : régulier, mais sans nom et sans signification pour un habitant.

## Conséquences

- Les IRIS d'activités, les IRIS divers (parcs, bois) et les communes non découpées sont présentés comme tels.
- Une source qui ne descend pas sous la commune (les loyers de l'ANIL) est affichée comme celle de la commune, jamais comme celle du quartier.
