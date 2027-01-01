# 0016 · Un territoire local plus large, hors du dépôt

Statut : acceptée
Date : 2026-12-16

## Contexte

Le pilote figé (ADR 0004) ne compte que Balma et Pechbusque : une banlieue et un village. Il ne montre ni une ville dense (immeubles, grandes copropriétés, nombreux DPE par adresse), ni plusieurs communes côte à côte, ni des quartiers qui se touchent d'une commune à l'autre. Pour essayer le produit sur des cas plus complexes, la base locale doit pouvoir contenir davantage, sans alourdir les tests ni la CI.

## Décision

- Le pipeline connaît deux territoires : `pilot` (Balma et Pechbusque), par défaut, et `toulouse` : le pilote, plus Toulouse, L'Union, Aucamville, Blagnac et Tournefeuille. La variable `TERRITORY` choisit le territoire de `pnpm data:extract`, `data:load` et `data:validate` ; `pnpm data:toulouse` enchaîne les trois.
- L'extrait `toulouse` va dans `data/local/toulouse` et ses téléchargements dans `data/raw/toulouse` : ni l'un ni l'autre n'est versionné.
- Les tests, la CI, la suite sur la vraie carte et les vérifications restent sur le pilote figé, comme le prévoit l'ADR 0004.
- Les contrôles de jointure sont les mêmes pour les deux territoires : un taux sous son minimum à Toulouse est un problème de données à corriger.

## Options écartées

- **Ajouter Toulouse au pilote versionné** : les chiffres cités par les tests et la doc changeraient, l'extrait pèserait vingt fois plus lourd dans git, et chaque test le chargerait.
- **Un dossier de téléchargements partagé entre territoires** : certains fichiers bruts (IRIS, zonages de Géorisques) sont déjà filtrés sur les communes du territoire et se mélangeraient.

## Conséquences

- La base locale peut contenir les deux territoires, mais pas en même temps : chaque chargement remplace le précédent.
- L'extrait `toulouse` n'est pas figé : deux postes peuvent avoir des chiffres différents selon la date de leur extraction.
- Les sources départementales (BAN, BDNB, établissements scolaires) sont téléchargées une fois par territoire.
- Passer à tout le département puis à la France demandera d'autres choix (exports nationaux, chargement par `COPY`, stockage des extraits hors de git).
