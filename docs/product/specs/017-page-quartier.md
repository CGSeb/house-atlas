# 017 · Page quartier

Statut : prêt
Dépend de : 014, 015
Vérifiée : 2026-11-20
Maquette : `docs/product/maquettes/quartier.html` (`?code=310440102`, `?code=314110000`)

Les specs 001 à 012 citées ici sont livrées : leur comportement est décrit dans `docs/product/fonctionnalites/`, et la correspondance entre numéros et pages est dans `docs/adr/0012-documentation-fonctionnelle.md`.

## Objectif utilisateur

Un quartier a sa propre page, que je peux partager comme celle d'une adresse : j'y lis ses prix, ses loyers et son parc de logements, et je vois comment les prix ont évolué année après année.

## Critères d'acceptation

- [ ] La page est à l'URL `/quartiers/<code IRIS>`, non indexée. Un code inconnu affiche « Quartier introuvable » ; une API muette affiche « Informations indisponibles pour le moment », comme la fiche habitation.
- [ ] En tête : fil d'Ariane (commune), nom du quartier, « Quartier de Balma · IRIS 310440102 » (ou, pour une commune non découpée, « Pechbusque n’est pas découpée en quartiers : la fiche porte sur toute la commune. »), puis des tuiles : prix médian des maisons, prix médian des appartements, loyer d'une maison dans la commune, nombre de bâtiments. Un prix sous le seuil affiche « Données insuffisantes » (spec 004), un loyer absent « Aucune estimation » (spec 009). Un quartier d'activités ou divers est présenté comme le dit la spec 002. À côté, une petite carte du contour du quartier, et un bouton « Voir sur la carte » qui ouvre `/carte?quartier=<code>`.
- [ ] Le bloc « Prix de vente » trace le prix médian au m² par année, une courbe pour les maisons et une pour les appartements, avec les règles de la spec 004 : une année sous 5 ventes n'a pas de point et coupe la courbe. Au survol, au toucher ou au clavier (une zone focalisable par année, parcourue avec Tab), une ligne verticale marque l'année et une infobulle donne, pour chaque série, le prix et le nombre de ventes, ou « moins de 5 ventes ». Le tableau par année de la spec 004 reste sous le graphique, replié dans « Voir le détail par année ».
- [ ] Les blocs « Loyers de la commune » (spec 009) et « Énergie des logements » (barre des étiquettes et périodes de construction de la spec 003, avec leurs nombres de DPE) suivent, côte à côte sur desktop.
- [ ] Un bloc « Autres quartiers de <commune> » mène à leurs pages, par ordre alphabétique ; il n'apparaît pas pour une commune non découpée.
- [ ] Le panneau quartier de la carte (spec 014) et le fil d'Ariane de la fiche habitation (spec 015) mènent à cette page.
- [ ] La fiche habitation gagne un bloc « Quartier : <nom> » entre Risques et Références : prix médians maisons et appartements du quartier, loyer de la commune, barre des étiquettes, lien « Voir la fiche du quartier ». Ce sont des agrégats de la spec 004 : la fiche ne montre toujours aucune vente individuelle. Un prix sous le seuil affiche « Données insuffisantes ». Sans quartier connu, le bloc n'apparaît pas.

## Données

Celles des specs 003, 004 et 009, sans nouvel appel à l'API. La règle de la vision sur les ventes ne change pas : seuls des prix médians d'au moins 5 ventes s'affichent.

## Preuve attendue

Une recette `verify` sur La Plaine (années insuffisantes en 2023 et 2024 pour les maisons) et sur Pechbusque, en desktop et en téléphone, avec `expect-accessible` : l'infobulle de 2022 au clavier, les valeurs recoupées avec `verify db`. La recette de la fiche `dwelling-sheet` qui vérifiait l'absence de « € » est remplacée par une vérification qu'aucune date ni valeur de vente individuelle n'apparaît.

## Hors périmètre

La comparaison de deux quartiers. L'évolution des loyers, que l'ANIL dit non comparable d'un millésime à l'autre.
