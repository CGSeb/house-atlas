# House Atlas

Un atlas des habitations françaises construit à partir des données publiques ouvertes : la fiche d'une habitation, la carte et les statistiques de quartier (énergie, prix, risques, services).

## Organisation du dépôt

| Dossier             | Contenu                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| `apps/web`          | Front [Next.js](https://nextjs.org/) : pages, fiches et carte [MapLibre](https://maplibre.org/)    |
| `apps/api`          | API [NestJS](https://nestjs.com/) (adaptateur Node), base via [Drizzle](https://orm.drizzle.team/) |
| `apps/pipeline`     | Pipeline de données (DuckDB puis PostGIS) : extrait, charge et contrôle le territoire pilote       |
| `data/pilot`        | Extrait figé du territoire pilote (Balma et Pechbusque), au format Parquet                         |
| `data/local`        | Extraits locaux non versionnés, comme `toulouse` (Toulouse et ses voisines, plus le pilote)        |
| `packages/tsconfig` | Configurations TypeScript partagées (base stricte, Node, NestJS, Next.js)                          |
| `packages/shared`   | Schémas [Zod](https://zod.dev/) et types partagés entre l'API et le front                          |
| `research`          | Recherche sur les sources de données : inventaire, clés de jointure et graphe interactif           |

Services locaux (Docker Compose) : PostgreSQL + PostGIS, et [Martin](https://martin.maplibre.org/) pour servir les tuiles vectorielles.

## Démarrer

Prérequis : Node.js 26 et Docker Desktop.

```bash
cp .env.example .env        # puis choisis un mot de passe pour la base
pnpm install
pnpm db:up               # PostGIS sur :5433, Martin sur :3001
pnpm db:migrate          # applique les migrations Drizzle
pnpm dev                 # front sur :3000, API sur :4000
```

- Front : <http://localhost:3000>
- État de l'API et de la base : <http://localhost:4000/health>
- Catalogue des tuiles : <http://localhost:3001/catalog>

Pour lancer toute l'appli dans Docker, en build de production :

```bash
pnpm app:up              # migrations, API sur :4000, front sur :3000, avec PostGIS et Martin
pnpm data:load           # charge le territoire pilote depuis la machine hôte
pnpm app:down            # arrête tout
```

Les ports publiés se changent avec `APP_WEB_PORT` et `APP_API_PORT` dans `.env`. `pnpm app:up` reconstruit les images à chaque lancement ; n'utilise pas `pnpm dev` en même temps, les ports se chevauchent.

## Commandes

| Commande                        | Effet                                                                                                                                                                                                 |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                      | Lance le front, l'API et le paquet partagé en mode développement                                                                                                                                      |
| `pnpm build`                    | Compile tous les paquets                                                                                                                                                                              |
| `pnpm check`                    | Vérifie tout avant un commit : format, lint, types, tests, architecture et code inutilisé (demande `pnpm db:up` : les tests e2e de l'API créent leur propre base PostGIS, migrée puis supprimée)      |
| `pnpm fix`                      | Formate le code et corrige ce que le linter sait corriger                                                                                                                                             |
| `pnpm lint`                     | Vérifie le code avec oxlint (règles typées, avertissements bloquants)                                                                                                                                 |
| `pnpm typecheck`                | Vérifie les types                                                                                                                                                                                     |
| `pnpm deps`                     | Vérifie les règles d'architecture (dependency-cruiser)                                                                                                                                                |
| `pnpm knip`                     | Cherche les fichiers, exports et dépendances inutilisés                                                                                                                                               |
| `pnpm structure`                | Vérifie l'organisation des dossiers (un module Nest par fonctionnalité, dossiers permis dans le front)                                                                                                |
| `pnpm test`                     | Lance les tests                                                                                                                                                                                       |
| `pnpm test:e2e`                 | Lance les tests de bout en bout de l'API                                                                                                                                                              |
| `pnpm agent:setup`              | Prépare un worktree git : partage le `.env` du dépôt principal, installe les dépendances et vérifie que Postgres répond                                                                               |
| `pnpm coverage:changed`         | Vérifie qu'au moins 80 % des lignes modifiées du front et de l'API sont exécutées par un test                                                                                                         |
| `pnpm data:load`                | Charge le territoire pilote dans la base (`pnpm data:validate` contrôle ses jointures, `pnpm data:extract` le reconstruit depuis les sources)                                                         |
| `pnpm data:toulouse`            | Extrait, charge et contrôle le territoire local `toulouse` (pilote, Toulouse, L'Union, Aucamville, Blagnac, Tournefeuille) dans `data/local` ; `TERRITORY=toulouse` vaut pour chaque commande `data:` |
| `pnpm db:up` / `pnpm db:down`   | Démarre ou arrête PostGIS et Martin                                                                                                                                                                   |
| `pnpm db:migrate`               | Applique les migrations Drizzle à la base locale                                                                                                                                                      |
| `pnpm app:up` / `pnpm app:down` | Démarre ou arrête toute l'appli dans Docker : migrations, API, front, PostGIS et Martin                                                                                                               |
| `pnpm verify <commande>`        | Lance l'appli depuis une base vide et la pilote dans un vrai navigateur (Docker) pour regarder un changement ; voir `.claude/skills/verify-house-atlas/SKILL.md`                                      |

La CI (GitHub Actions) relance `pnpm check` (avec les scripts de `.claude/hooks` et `scripts/`) et le build sur chaque pull request et sur `main`, et bloque les failles graves des dépendances de production (`pnpm audit --prod`). Dependabot propose chaque semaine les mises à jour des dépendances, des actions et des images Docker.

## Travailler avec des agents

Les consignes des agents sont dans [`AGENTS.md`](AGENTS.md) (repris par `CLAUDE.md`). Claude Code formate et linte chaque fichier modifié, puis relance `pnpm check` avant de rendre la main (`.claude/settings.json`). Pour tout le monde, [lefthook](https://lefthook.dev/) formate et linte les fichiers indexés à chaque commit et vérifie le format du message (`type: :gitmoji: Subject`) ; il s’installe avec `pnpm install`.

Pour regarder un changement dans l'appli réelle, la skill `verify-house-atlas` lance l'appli depuis une base vide migrée, la pilote dans un Chromium de l'image Docker officielle de Playwright (la carte comprise, en WebGL logiciel) et garde les preuves dans `.verify/` (non versionné). Ce qu'un changement doit faire est prouvé par les tests : les tests du front, les tests e2e de l'API et la suite `pnpm test:browser` sur la vraie carte.

## Recherche sur les données

L'inventaire des sources (BDNB, DVF, DPE, BAN, RNB, IRIS…) avec leur licence, leur maille et leurs clés de jointure est dans [`research/docs/recherche-sources-de-donnees.md`](research/docs/recherche-sources-de-donnees.md). Le graphe interactif des sources s'ouvre avec `python -m http.server 8123 --directory research`, puis <http://localhost:8123/atlas/>.
