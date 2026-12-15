# 0004 · Un territoire pilote figé et versionné

Statut : acceptée
Date : 2026-11-18

## Contexte

Les sources couvrent toute la France et pèsent plusieurs dizaines de gigaoctets. Les télécharger à chaque test ou à chaque vérification serait long et fragile, et leurs valeurs changent d'un millésime à l'autre : un test écrit sur des données mouvantes casse sans que le code ait changé. Des données écrites à la main, elles, ne montrent pas les cas réels (DPE sans étiquette, bâtiments accolés, adresses mal géocodées).

## Décision

- Le produit est construit sur un territoire pilote : Balma et Pechbusque (Haute-Garonne), une commune urbaine et une commune rurale. Les équipements et les arrêts sont pris jusqu'à 5 km autour.
- Le pipeline extrait ce territoire de chaque source dans `data/pilot` (fichiers Parquet et manifeste), qui est versionné. Les téléchargements bruts restent dans `data/raw`, non versionné.
- Les tests et les vérifications d'une fonctionnalité qui affiche des données tournent sur cet extrait, jamais sur des lignes écrites à la main.
- Le pipeline contrôle les taux de jointure entre sources. Un taux sous son minimum est un problème de données à corriger, pas un seuil à baisser.

## Options écartées

- **Toute la France dès le départ** : des temps de chargement et de vérification incompatibles avec un travail par petites étapes.
- **Des jeux de données fabriqués** : ils ne contiennent que les cas auxquels on a pensé.

## Conséquences

- Les chiffres cités dans la doc et les tests (nombre de DPE, de ventes) sont ceux du pilote à sa date d'extraction.
- Étendre le territoire demandera de revoir le volume, le temps de chargement et l'hébergement des données.
