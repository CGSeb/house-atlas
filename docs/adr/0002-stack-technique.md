# 0002 · Next.js, NestJS, PostGIS, Drizzle, Martin et DuckDB

Statut : acceptée
Date : 2026-11-17

## Contexte

House Atlas croise des jeux de données publics volumineux et géographiques (adresses, bâtiments, parcelles, DPE, ventes), les sert sur une carte et dans des pages de fiche. Il faut une base spatiale, un moyen de servir des tuiles vectorielles, un outil d'import rapide sur des fichiers CSV et Parquet de plusieurs gigaoctets, et une application web. Le projet est mené en TypeScript de bout en bout, par une personne qui quitte Symfony.

## Décision

- **Front** : Next.js (App Router, React, TypeScript) et MapLibre GL JS pour la carte.
- **API** : NestJS en TypeScript, organisée en modules par fonctionnalité.
- **Base** : PostgreSQL avec PostGIS. Le schéma est décrit avec Drizzle, qui génère les migrations ; les requêtes spatiales s'écrivent en SQL.
- **Tuiles** : Martin sert les tuiles vectorielles directement depuis des vues PostGIS.
- **Import des données** : DuckDB lit et prépare les sources, puis le pipeline charge le résultat dans PostGIS.
- Un monorepo pnpm et Turborepo réunit le front, l'API, le pipeline et le paquet partagé.

## Options écartées

- **Symfony, FastAPI** : deux langages entre le front et l'API, alors qu'un seul suffit.
- **Astro** pour le front : léger, mais moins adapté à une application interactive autour d'une carte.
- **Prisma** : il gère mal les types et les requêtes PostGIS.
- **Générer des tuiles statiques** : à reconstruire à chaque chargement de données, alors que Martin lit les vues à jour.
- **Python pour l'import** : DuckDB fait le travail depuis Node, sans second écosystème. Python reste envisageable plus tard pour des calculs (estimation de prix, calcul de DPE).

## Conséquences

- Les types circulent du schéma de la base jusqu'au front, à travers le paquet partagé (ADR 0003).
- Le développement local demande Docker, pour PostGIS et Martin.
