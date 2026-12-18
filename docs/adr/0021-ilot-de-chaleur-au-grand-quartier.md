# 0021 · L'îlot de chaleur se lit au grand quartier, pour toute la France

Statut : acceptée
Date : 2026-12-18

## Contexte

La page quartier et la fiche habitation vont dire de combien de degrés le quartier est plus chaud qu'une zone sans effet de ville. La BDNB reprend cet écart du projet de recherche Sat4BDNB (2022-2024), terminé : l'intensité maximale de l'îlot de chaleur urbain, en °C, calculée pour une année météorologique type de 2010-2020. Elle ne la donne pas par IRIS mais par grand quartier de l'Insee, un regroupement d'IRIS voisins, et seulement pour 1 955 grands quartiers de France.

L'export départemental de la Haute-Garonne contient la table entière, pour toute la France. Aucun de ses grands quartiers n'est à Balma ni à Pechbusque : sur le territoire pilote, aucun IRIS n'est couvert. La source ne propose aucun seuil pour dire qu'un écart est faible ou fort.

## Décision

L'îlot de chaleur d'un IRIS est celui de son grand quartier, lu par le code ; la table garde tous les grands quartiers étudiés en France ; les niveaux faible, moyen et fort sont fixés par House Atlas.

- Un IRIS appartient au grand quartier dont le code est formé des 7 premiers caractères du sien (le code de la commune puis 2 chiffres). Le rattachement ne se fait jamais par la position. Plusieurs IRIS voisins partagent donc le même chiffre.
- La table garde toutes les lignes de la source, pas seulement celles du territoire, par exception au territoire pilote de l'[ADR 0004](0004-territoire-pilote-fige.md) et au filtre sur les bâtiments du territoire de l'[ADR 0009](0009-bdnb-export-departemental.md) : elle est petite (moins de 2 000 lignes), et aucune ligne ne concerne le pilote, qui n'aurait sinon aucun cas réel.
- L'écart, arrondi au dixième, est faible sous 6,5 °C, moyen de 6,5 °C compris à 7,5 °C non compris, et fort à partir de 7,5 °C. Ces seuils sont fixes : ils partagent les grands quartiers étudiés en trois groupes proches (562, 724 et 669) et ne se recalculent pas à partir de la table.

## Options écartées

- **Rattacher un IRIS au grand quartier qui le contient sur la carte** : le code donne le rattachement exact de l'Insee, sans dépendre de la précision des contours.
- **Filtrer la table sur le territoire** : elle serait vide sur le pilote, et le chiffre ne pourrait être éprouvé sur aucune ligne réelle.
- **Recalculer les seuils à chaque chargement (tiers de la table)** : un quartier changerait de niveau sans que son chiffre change, et le territoire chargé ne contient qu'une partie de la France.
- **Reprendre les seuils de la source** : la BDNB n'en donne pas.

## Conséquences

- Un IRIS hors des grands quartiers étudiés n'a pas d'îlot de chaleur : l'absence ne veut pas dire que le quartier n'est pas plus chaud. Le projet est terminé, la couverture ne s'étendra sans doute pas.
- Le niveau compare un quartier aux autres quartiers étudiés en France, pas à sa ville.
- Le pipeline contrôle que la table compte au moins 99 % des 1 955 grands quartiers du millésime de référence. Un nouveau millésime qui en change le nombre demande de revoir ce contrôle.
- Si un découpage des grands quartiers change, le rattachement par le code peut ne plus correspondre aux IRIS du millésime chargé.
