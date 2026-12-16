# 0014 · Supprimer les fiches de vérification et leur rejeu

Statut : acceptée
Date : 2026-12-16

## Contexte

L'[ADR 0013](0013-preuve-par-les-tests.md) a mis en pause le rejeu des fiches de vérification, en attendant une petite suite de tests dans un navigateur sur la vraie carte. Cette suite existe (`pnpm test:browser`, un job de la CI), et tout ce que vérifiaient les fiches est désormais prouvé par un test du front, un test de l'API sur une vraie base ou un test de cette suite. Les fiches ne sont plus rejouées ni mises à jour : elles décrivent une application qui a changé, et les garder ferait croire qu'elles prouvent encore quelque chose.

La conséquence de l'[ADR 0012](0012-documentation-fonctionnelle.md) sur les fiches (« Les fiches de vérification restent la preuve exécutable ») n'a plus cours : la preuve exécutable d'une fonctionnalité, ce sont ses tests.

## Décision

La pause de l'ADR 0013 se termine par la suppression des fiches de vérification et de tout ce qui ne servait qu'à elles.

- Le dossier des fiches, le rejeu, le contrôle des fiches et le job de la CI qui les rejouait sur demande sont supprimés.
- La skill `verify-house-atlas` reste : c'est l'outil pour regarder un changement dans l'application réelle, et garder des captures ou des réponses comme preuves d'un passage. Elle ne prouve plus qu'une fonctionnalité marche.
- Un chiffre est prouvé par le test de l'API qui le calcule, sur les lignes que ce test insère ; les jointures du territoire pilote, par `pnpm data:validate`.
- La skill de vérification n'est pas branchée sur les agents qui construisent les fonctionnalités : elle ferait revenir les fiches.

## Options écartées

- **Garder les fiches en pause** : personne ne les met à jour, et elles divergent de l'application à chaque changement.
- **Réécrire les fiches pour la nouvelle mise en page et réactiver leur rejeu** : il referait en lent ce que les tests prouvent déjà.

## Conséquences

- Il n'y a plus qu'une façon de prouver la vraie carte : la suite `pnpm test:browser`.
- Personne n'a plus de fiche à tenir à jour quand une fonctionnalité change ; la doc fonctionnelle reste la description pour les personnes.
- L'ADR 0013 reste acceptée : seule sa pause prend fin.
