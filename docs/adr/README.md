# Décisions d'architecture (ADR)

Une ADR (Architecture Decision Record) consigne une décision qui engage le projet : son contexte, ce qui a été choisi, ce qui a été écarté et ce que cela implique. Elle répond à la question « pourquoi est-ce comme ça ? » quand le code et la [doc fonctionnelle](../product/fonctionnalites/README.md) ne disent que « comment c'est ».

## Quand en écrire une

- Un choix difficile à défaire : une technologie, une source de données, une clé de jointure, une façon de stocker ou de servir les données.
- Une règle qui contraint les fonctionnalités à venir : ce qu'on n'affiche jamais, ce qu'on ne fait pas.
- Un choix entre plusieurs options raisonnables, quand celle qui a été écartée reviendra sûrement sur la table.

Un détail d'implémentation qu'un relecteur comprend en lisant le code n'en mérite pas.

## Comment

- Copier [`modele.md`](modele.md) en `NNNN-titre-court.md`, avec le numéro suivant, et l'ajouter à la liste ci-dessous.
- Une ADR acceptée ne se réécrit pas. Pour revenir sur une décision, écrire une nouvelle ADR qui la remplace, et passer l'ancienne en « remplacée par NNNN ».
- L'ADR va dans la pull request qui met la décision en œuvre, ou la précède.
- Elle est en français, comme le reste de `docs/`.

## Liste

| N°                                                   | Décision                                                            | Statut             |
| ---------------------------------------------------- | ------------------------------------------------------------------- | ------------------ |
| [0001](0001-consigner-les-decisions.md)              | Consigner les décisions dans des ADRs                               | Acceptée           |
| [0002](0002-stack-technique.md)                      | Next.js, NestJS, PostGIS, Drizzle, Martin et DuckDB                 | Acceptée           |
| [0003](0003-contrat-partage-zod.md)                  | Un paquet partagé en Zod, seul contrat entre l'API et le front      | Acceptée           |
| [0004](0004-territoire-pilote-fige.md)               | Un territoire pilote figé et versionné                              | Acceptée           |
| [0005](0005-pas-de-vente-individuelle.md)            | Pas de vente individuelle : des agrégats d'au moins 5 ventes        | Acceptée           |
| [0006](0006-quartier-iris.md)                        | Le quartier est la zone IRIS de l'Insee                             | Acceptée           |
| [0007](0007-identifiants-nationaux.md)               | Les identifiants nationaux comme clés : BAN, RNB                    | Acceptée           |
| [0008](0008-compter-tous-les-dpe.md)                 | Compter tous les DPE, sans dédoublonnage                            | Acceptée           |
| [0009](0009-bdnb-export-departemental.md)            | Lire la BDNB depuis son export départemental                        | Acceptée           |
| [0010](0010-aucune-personne-aucune-indexation.md)    | Ne nommer aucune personne et ne pas indexer les pages               | Acceptée           |
| [0011](0011-preuve-dans-l-application-reelle.md)     | Prouver chaque fonctionnalité dans l'application réelle             | Remplacée par 0013 |
| [0012](0012-documentation-fonctionnelle.md)          | Une documentation fonctionnelle à la place des specs du dépôt       | Acceptée           |
| [0013](0013-preuve-par-les-tests.md)                 | Prouver par les tests, et une petite suite sur la vraie carte       | Acceptée           |
| [0014](0014-suppression-des-fiches.md)               | Supprimer les fiches de vérification et leur rejeu                  | Acceptée           |
| [0015](0015-commune-union-des-iris.md)               | La commune est l'union de ses IRIS                                  | Acceptée           |
| [0016](0016-territoire-local-toulouse.md)            | Un territoire local plus large, hors du dépôt                       | Acceptée           |
| [0017](0017-consommation-electrique-reelle.md)       | La consommation d'électricité réelle, à partir de 10 compteurs      | Acceptée           |
| [0018](0018-nom-des-monuments-historiques.md)        | Le nom officiel d'un monument historique peut être affiché          | Acceptée           |
| [0019](0019-logements-sociaux-au-moins-deux.md)      | Les logements sociaux d'un bâtiment, à partir de 2                  | Acceptée           |
| [0020](0020-numero-des-autorisations-d-urbanisme.md) | Le numéro d'une autorisation d'urbanisme peut être affiché          | Acceptée           |
| [0021](0021-ilot-de-chaleur-au-grand-quartier.md)    | L'îlot de chaleur se lit au grand quartier, pour toute la France    | Acceptée           |
| [0022](0022-acces-internet-arcep.md)                 | L'accès à internet vient de l'ARCEP, rattaché par l'identifiant BAN | Acceptée           |
| [0023](0023-logements-recensement.md)                | Le profil des logements vient du recensement                        | Acceptée           |
| [0024](0024-niveau-de-vie-filosofi.md)               | Le niveau de vie vient des fichiers Filosofi de l'Insee             | Acceptée           |
