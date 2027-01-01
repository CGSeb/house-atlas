# Développer House Atlas

[Présentation du projet](../README.md) · [Installation](#démarrer) · [Développement](#développer-en-local) · [Données](#données-locales) · [Tests](#vérifier-un-changement) · [Commandes](#commandes)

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

Installe Git, Node.js 26, pnpm 12.21.0 (version fixée dans [package.json](../package.json)) et Docker avec Compose. Démarre Docker avant de continuer. Les commandes ci-dessous utilisent Bash, par exemple sous Ubuntu ou WSL.

Pour une première installation, clone le dépôt et prépare la configuration locale.

```bash
git clone https://github.com/CGSeb/house-atlas.git
cd house-atlas
cp .env.example .env
```

Dans `.env`, remplace `change-me` dans `POSTGRES_PASSWORD` et dans `DATABASE_URL` par le même mot de passe adapté à une URL. Garde ce fichier sur ta machine. Lance ensuite ces commandes depuis la racine du dépôt.

```bash
pnpm install                # les conteneurs utilisent les node_modules du dépôt
pnpm app:up                 # base, tuiles, migrations, paquet partagé, API et front
pnpm data:load              # charge le territoire pilote
pnpm data:validate          # contrôle les jointures du pilote
```

- Front : <http://localhost:3000>
- État de l'API et de la base : <http://localhost:4000/health>
- Catalogue des tuiles : <http://localhost:3001/catalog>

Ouvre l’accueil et cherche une rue de Balma pour vérifier que les adresses apparaissent. Si la base ne répond pas, lance `pnpm db:ping` et consulte `docker compose ps`.

## Développer en local

Relance la pile avec `pnpm app:up` et arrête-la avec `pnpm app:down`. Les données restent dans le volume PostgreSQL entre deux sessions. Pour travailler sur les composants isolément, lance `pnpm storybook` et ouvre <http://localhost:6006>.

L'appli tourne dans Docker en mode développement : le dépôt est monté dans les conteneurs, le front (`next dev`), l'API (`nest --watch`) et le paquet partagé (`tsc --watch`) se rechargent à chaque modification. Docker Desktop les montre dans le groupe `house-atlas` ; `docker compose logs -f api web` suit leurs journaux. Après un changement de dépendances, relance `pnpm install` sur la machine puis `docker compose restart api web shared`.

`pnpm app:prod` lance à la place les images de production (`Dockerfile`, `compose.prod.yaml`), reconstruites à chaque lancement ; `pnpm app:up` revient au mode développement. Les ports publiés se changent avec `APP_WEB_PORT` et `APP_API_PORT` dans `.env`.

## Données locales

Le pilote de Balma et Pechbusque est déjà dans `data/pilot`. Il suffit de le charger pour développer. Pour reconstruire les fichiers depuis les sources, lance `pnpm data:extract` avant le chargement.

Pour ajouter Toulouse, L’Union, Aucamville, Blagnac et Tournefeuille au pilote, lance `pnpm data:toulouse`. Les fichiers restent dans `data/local/toulouse`, hors du dépôt. Pour contrôler cet extrait ou revenir au pilote, utilise les commandes suivantes.

```bash
TERRITORY=toulouse pnpm data:validate
pnpm data:load
pnpm data:validate
```

## Vérifier un changement

Si l'application ne tourne pas, lance `pnpm db:up` pour démarrer PostGIS et Martin. Dans un worktree, fais-le depuis le dépôt principal et lance `pnpm agent:setup` dans le worktree.

- Pendant le développement, cible un paquet avec `pnpm --filter @house-atlas/web test` ou `pnpm --filter @house-atlas/api test:e2e`.
- Avant de proposer un changement, lance `pnpm check`. Ajoute `pnpm build` si la configuration ou les dépendances changent.
- Pour la carte, sa page, son panneau ou ses tuiles, lance aussi `pnpm test:browser`. La suite utilise Chromium et le territoire pilote dans une application compilée pour la production.
- Pour reproduire un test du front sensible à la vitesse d’exécution, lance `pnpm stress`, puis reprends la commande avec la graine indiquée en cas d’échec.

Les [décisions d’architecture](adr/) expliquent les choix techniques du projet.

## Commandes

| Commande                        | Effet                                                                                                                                                                                                 |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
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
| `pnpm db:up` / `pnpm db:down`   | Démarre PostGIS et Martin seuls, ou arrête tout                                                                                                                                                       |
| `pnpm db:migrate`               | Applique les migrations Drizzle à la base locale                                                                                                                                                      |
| `pnpm app:up` / `pnpm app:down` | Démarre ou arrête toute l'appli dans Docker, en mode développement : migrations, API, front, PostGIS et Martin ; `pnpm app:prod` lance les images de production                                       |
| `pnpm verify <commande>`        | Lance l'appli depuis une base vide et la pilote dans un vrai navigateur (Docker) pour regarder un changement ; voir `.claude/skills/verify-house-atlas/SKILL.md`                                      |

La CI (GitHub Actions) relance `pnpm check` (avec les scripts de `.claude/hooks` et `scripts/`) et le build sur chaque pull request et sur `main`, et bloque les failles graves des dépendances de production (`pnpm audit --prod`). Dependabot propose chaque semaine les mises à jour des dépendances, des actions et des images Docker.

## Travailler avec des agents

Les consignes des agents sont dans [`AGENTS.md`](../AGENTS.md) (repris par `CLAUDE.md`). Claude Code formate et linte chaque fichier modifié, puis relance `pnpm check` avant de rendre la main (`.claude/settings.json`). Pour tout le monde, [lefthook](https://lefthook.dev/) formate et linte les fichiers indexés à chaque commit et vérifie le format du message (`type: :gitmoji: Subject`) ; il s’installe avec `pnpm install`.

Pour regarder un changement dans l'appli réelle, la skill `verify-house-atlas` lance l'appli depuis une base vide migrée, la pilote dans un Chromium de l'image Docker officielle de Playwright (la carte comprise, en WebGL logiciel) et garde les preuves dans `.verify/` (non versionné). Ce qu'un changement doit faire est prouvé par les tests : les tests du front, les tests e2e de l'API et la suite `pnpm test:browser` sur la vraie carte.

## Recherche sur les données

L'inventaire des sources (BDNB, DVF, DPE, BAN, RNB, IRIS…) avec leur licence, leur maille et leurs clés de jointure est dans [`research/docs/recherche-sources-de-donnees.md`](../research/docs/recherche-sources-de-donnees.md). Le graphe interactif des sources s'ouvre avec `python -m http.server 8123 --directory research`, puis <http://localhost:8123/atlas/>.
