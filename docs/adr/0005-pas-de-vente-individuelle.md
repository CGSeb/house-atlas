# 0005 · Pas de vente individuelle : des agrégats d'au moins 5 ventes

Statut : acceptée
Date : 2026-11-20

## Contexte

DVF publie chaque vente immobilière : prix, date, adresse, parcelle, surface. Les textes (article R*112 A-3 du Livre des procédures fiscales, conditions d'utilisation de la DGFiP) interdisent de permettre la réidentification des personnes et l'indexation par les moteurs de recherche. Le risque propre à House Atlas est de relier une vente à un logement, à un DPE ou à une fiche d'adresse précise, ce qui identifierait mieux que DVF seul. L'analyse complète est dans `research/docs/cadre-legal-dvf.md`.

## Décision

- Le site ne montre aucune vente individuelle. Les prix sont des médianes au m², agrégées au quartier, sur 5 ans puis par année.
- Un groupe de moins de 5 ventes n'est pas affiché. Une année masquée entraîne le masquage d'une seconde, pour qu'aucune valeur ne se déduise du total et des autres années.
- Aucune réponse de l'API ne contient de vente, de parcelle, de date exacte ni de coordonnée de vente.
- Seul le module des prix du quartier de l'API lit les ventes. `pnpm product` le vérifie.

## Options écartées

- **Un seuil de 11** : c'est la règle de diffusion des données fiscales de la DGFiP et de l'Insee, qui ne s'applique pas à un fichier que la loi publie vente par vente. Il cacherait la plupart des quartiers du pilote.
- **Afficher les ventes, comme l'application DVF d'Etalab** : permis sous conditions (pas d'indexation, pas de lien avec une donnée plus identifiante, information RGPD, purge à 5 ans), mais à traiter à part, avec un avis juridique avant l'ouverture publique.

## Conséquences

- Le seuil de 5 est un choix de fiabilité : aucun prix affiché n'est celui d'une seule vente.
- Une fonctionnalité de ventes individuelles demandera une nouvelle ADR qui complète celle-ci.
