# 009 · Loyers du quartier

Statut : prêt
Dépend de : 004
Vérifiée : 2026-11-20

## Objectif utilisateur

Sur la fiche d'un quartier, je connais l'ordre de grandeur des loyers de sa commune, à côté des prix de vente, et je sais si cette estimation est fiable.

## Critères d'acceptation

- [ ] La fiche quartier montre un bloc « Loyers de la commune » juste après le bloc « Prix ». Son titre nomme la commune, comme la fiche (« Loyers de la commune : Balma »). Il donne le loyer estimé au m² des appartements, puis celui des maisons : « Appartement : 13,5 €/m² charges comprises (entre 11,7 et 15,6 €/m²) ».
- [ ] Un loyer et les bornes de sa fourchette s'écrivent arrondis au dixième d'euro, avec une virgule (13,536 donne « 13,5 »).
- [ ] Sous le titre du bloc : « Loyer d'annonce estimé pour un logement non meublé mis en location au 3e trimestre 2025 : ce n'est pas le loyer moyen des locataires en place. Dans 95 % des cas, le loyer réel du logement type est dans la fourchette indiquée. »
- [ ] Chaque type de bien dit l'échelle de son estimation : rien de plus quand elle est faite sur la commune ; « Estimé avec des communes voisines comparables, faute d'annonces suffisantes dans la commune. » quand elle est faite sur une maille ou sur l'intercommunalité.
- [ ] Un type de bien dont l'estimation est fragile, selon les critères de l'ANIL (moins de 30 annonces dans la commune, ou coefficient de détermination sous 0,5), ajoute : « Estimation peu fiable : peu d'annonces dans cette commune. » ou « Estimation peu fiable : le modèle explique mal les loyers observés. »
- [ ] Une commune absente de la carte des loyers affiche « Aucune estimation de loyer pour cette commune. ». Une commune présente pour un seul type de bien affiche, pour l'autre, « Appartement : aucune estimation » ou « Maison : aucune estimation ».
- [ ] Les messages d'un type de bien suivent sa ligne, l'échelle d'abord, la fiabilité ensuite.
- [ ] Le bloc indique « Source : Estimations ANIL, à partir des données du Groupe SeLoger et de leboncoin (carte des loyers 2025, ministère du Logement), données récupérées le <date> », la mention de source exigée par l'ANIL.
- [ ] Si les loyers ne répondent pas alors que le reste de la fiche répond, le bloc affiche « Les loyers de cette commune sont indisponibles pour le moment. » et le reste de la fiche s'affiche. Un code IRIS inconnu garde le comportement de la spec 003 (« Quartier introuvable »).

## Données

Nouvelle table remplie par le pipeline pour les communes de l'extrait, jointe à `iris_zone` par le code commune du quartier.

- **Source** : « Carte des loyers – indicateurs de loyers d'annonce par commune en 2025 » (data.gouv.fr, Licence Ouverte), fichiers `pred-app-mef-dhup.csv` (appartements) et `pred-mai-mef-dhup.csv` (maisons), séparés par des points-virgules, encodés en Windows-1252, décimales à virgule. Une ligne par commune (`INSEE_C`), géographie au 1er janvier 2025.
- **Loyer** : `loypredm2`, loyer d'annonce charges comprises au m², pour un appartement type de 52 m² ou une maison type de 92 m². **Fourchette** : `lwr.IPm2` et `upr.IPm2`, l'intervalle de prédiction à 95 %.
- **Échelle** : `TYPPRED`. `commune` : estimation de la commune. `maille` ou `EPCI` : estimation d'un groupe de communes.
- **Fiabilité** : `nbobs_com` (annonces dans la commune) sous 30, ou `R2_adj` sous 0,5. Si les deux, le message du nombre d'annonces seul.
- **Date des sources** : la date de récupération de chaque source (`retrievedOn` de ses tables dans le manifeste).
- **Contrôles** : chaque commune de l'extrait a une ligne appartement et une ligne maison.

## Preuve attendue

Une fiche `verify` avec un quartier de Balma (estimations de la commune) et le quartier de Pechbusque (estimations de communes voisines, peu fiables), chaque valeur étant recoupée avec `verify db`. Des tests e2e de l'API sur le bloc complet, une estimation de maille, une estimation peu fiable et une commune absente.

## Hors périmètre

Les loyers par nombre de pièces (T1-T2, T3 et plus). Les loyers à l'échelle du quartier, que la source ne fournit pas. L'évolution des loyers, que l'ANIL dit non comparable d'un millésime à l'autre. Le rendement locatif et toute comparaison chiffrée entre loyers et prix de vente. Une carte des loyers. Les loyers sur la fiche habitation.
