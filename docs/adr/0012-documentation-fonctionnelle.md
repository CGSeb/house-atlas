# 0012 · Une documentation fonctionnelle à la place des specs du dépôt

Statut : acceptée
Date : 2026-12-15

## Contexte

Les fonctionnalités ont été décrites dans des specs numérotées de `docs/product/specs/`, chacune avec ses critères d'acceptation, ses données et sa preuve attendue. Une fois livrées, elles se contredisaient : une spec plus récente changeait le comportement d'une plus ancienne (l'en-tête commun a déplacé la recherche, les DPE neufs ont changé le DPE affiché), et il fallait lire plusieurs specs dans l'ordre pour savoir ce que fait le produit. Elles mélangeaient aussi le comportement et la technique (tables, colonnes, codes de nomenclature).

## Décision

- Le dépôt ne garde plus de specs. Ce que fait le produit est décrit dans `docs/product/fonctionnalites/`, une page par écran ou par bloc, qui décrit l'état actuel, en termes d'utilisateur, sans technique.
- Les choix techniques et les règles durables vont dans les ADRs (ADR 0001).
- Le détail technique d'une source (colonnes, codes, nomenclatures) se lit dans le code du pipeline et dans `research/`.
- Une fonctionnalité à venir est décrite dans le corps de son issue GitHub, qui est sa spec (`specs.location: issue` dans `docs/agents/factory.yml`). Une fois livrée, la pull request met à jour la page fonctionnelle concernée.
- Les specs livrées (001 à 012) sont supprimées : leur contenu fonctionnel est dans les nouvelles pages et leur historique reste dans git.
- Les specs encore ouvertes (013 à 017) passent dans le corps de leurs issues (#73 à #77), et le dossier `docs/product/specs/` disparaît, avec la vérification de son format dans `pnpm product`.

## Options écartées

- **Garder les specs et y ajouter un index** : il resterait à lire plusieurs specs pour un seul écran.
- **Garder la technique dans la doc fonctionnelle** : elle deviendrait fausse à chaque changement de schéma, sans que personne la relise.

## Conséquences

- Une spec n'est plus relue dans une pull request : elle se discute et se vérifie dans son issue (`check-spec` y écrit ses réponses et sa ligne `Vérifiée :`).
- Une spec ne peut plus être vérifiée par un outil du dépôt ; son format est celui que `write-spec` et `check-spec` suivent.
- Les fiches de vérification restent la preuve exécutable de chaque fonctionnalité ; la doc fonctionnelle en est la description pour les personnes.

## Correspondance des specs supprimées

Pour lire une spec ouverte, une issue ou un commit qui cite une spec livrée :

| Spec | Nom                                | Page                                                                                         |
| ---- | ---------------------------------- | -------------------------------------------------------------------------------------------- |
| 001  | Recherche d'adresse                | [Recherche d'adresse](../product/fonctionnalites/recherche-adresse.md)                       |
| 002  | Fiche habitation                   | [Fiche habitation](../product/fonctionnalites/fiche-habitation.md)                           |
| 003  | Vue quartier sur la carte          | [Quartiers](../product/fonctionnalites/quartiers.md)                                         |
| 004  | Prix du quartier                   | [Prix du quartier](../product/fonctionnalites/prix-quartier.md)                              |
| 005  | Filtres de la carte                | [Carte](../product/fonctionnalites/carte.md), « Légende et filtres »                         |
| 006  | Sélection d'un bâtiment au clavier | [Carte](../product/fonctionnalites/carte.md), « Sélection au clavier »                       |
| 007  | Risques de l'adresse               | [Risques de l'adresse](../product/fonctionnalites/risques-adresse.md)                        |
| 008  | Services à proximité               | [Services à proximité](../product/fonctionnalites/services-proximite.md)                     |
| 009  | Loyers du quartier                 | [Loyers de la commune](../product/fonctionnalites/loyers-commune.md)                         |
| 010  | Fiche habitation enrichie          | [Fiche habitation](../product/fonctionnalites/fiche-habitation.md), Bâtiment et Copropriété  |
| 011  | Rattachement des DPE neufs         | [Fiche habitation](../product/fonctionnalites/fiche-habitation.md), « Quel DPE est affiché » |
| 012  | Socle visuel et en-tête commun     | [Interface commune](../product/fonctionnalites/interface-commune.md)                         |
