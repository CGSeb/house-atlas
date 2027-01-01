# 0001 · Consigner les décisions dans des ADRs

Statut : acceptée
Date : 2026-12-15

## Contexte

Jusqu'ici, les raisons des choix du projet étaient dispersées : dans les sections « Données » et « Hors périmètre » des specs, dans `vision.md`, dans les messages de commit, ou nulle part. Un agent ou une personne qui reprend le code voit ce qui a été fait, pas pourquoi, et risque de défaire un choix délibéré.

## Décision

Chaque décision qui engage le projet est consignée dans une ADR de `docs/adr/`, au format de [`modele.md`](modele.md) : contexte, décision, options écartées, conséquences. Les décisions déjà prises avant cette ADR sont rattrapées, avec leur date d'origine.

## Options écartées

- **Garder les raisons dans les specs** : une spec décrit une fonctionnalité à construire ; une fois livrée, elle n'est plus le bon endroit pour chercher une décision qui touche plusieurs fonctionnalités.
- **Les garder dans `AGENTS.md`** : ce fichier est lu à chaque tour par les agents et doit rester court ; il donne les règles, pas leur histoire.

## Conséquences

- Une pull request qui prend une décision durable ajoute son ADR.
- Revenir sur une décision se fait par une nouvelle ADR, ce qui garde la trace de l'ancienne.
