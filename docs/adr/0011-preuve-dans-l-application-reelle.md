# 0011 · Prouver chaque fonctionnalité dans l'application réelle

Statut : remplacée par 0013
Date : 2026-11-17

## Contexte

Une grande partie du code est écrite par des agents. Des tests unitaires qui passent ne prouvent pas qu'une carte se dessine, qu'un panneau s'ouvre au clavier ou qu'un chiffre affiché correspond à la base. Il faut une preuve qu'une personne peut relire.

## Décision

- Toute modification qui change ce qu'un utilisateur voit ou fait est prouvée dans l'application réelle : base migrée, chargée avec le territoire pilote, front et API construits, navigateur Chromium piloté par rôles et noms accessibles.
- Chaque fonctionnalité a une fiche de vérification (dans la skill `verify-house-atlas`) qui dit comment l'atteindre, quels états essayer et ce qu'on doit observer. Les valeurs affichées sont recoupées avec la base.
- La CI rejoue toutes les fiches.
- Les tests de l'API tournent sur une vraie base PostGIS, jamais sur une base simulée.

## Options écartées

- **Des tests de bout en bout seuls** : ils prouvent un parcours mais ne laissent pas de trace lisible (captures, extraits de la page) à relire dans une pull request.

## Conséquences

- Une fonctionnalité livrée met à jour sa fiche de vérification et sa page de [doc fonctionnelle](../product/fonctionnalites/README.md) dans la même pull request.
- La vérification demande Docker et un accès à internet (fond de carte de l'IGN).
