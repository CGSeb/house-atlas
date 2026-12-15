# 0003 · Un paquet partagé en Zod, seul contrat entre l'API et le front

Statut : acceptée
Date : 2026-11-17

## Contexte

Le front lit les réponses de l'API. Si chaque côté décrit ces formes à sa manière, elles divergent sans que le compilateur le voie, et le front affiche une donnée mal lue au lieu d'une erreur.

## Décision

- Les formes qui traversent la frontière entre l'API et le front sont décrites une seule fois, en schémas Zod, dans `packages/shared`, un fichier par fonctionnalité.
- Le front valide chaque réponse de l'API avec ces schémas ; l'API valide ses entrées de la même façon.
- Le paquet partagé tourne dans Node et dans le navigateur : ni module Node, ni framework, Zod pour seule dépendance.
- Les applications ne s'importent jamais entre elles.

## Options écartées

- **Générer un client depuis un document OpenAPI** : une étape de génération de plus, et des types sans validation à l'exécution.
- **Partager seulement des types TypeScript** : rien ne vérifie à l'exécution que la réponse a la forme attendue.

## Conséquences

- Changer une réponse de l'API, c'est changer son schéma partagé, ce qui casse la compilation des deux côtés à la fois.
- dependency-cruiser et knip font respecter ces règles dans `pnpm check`.
