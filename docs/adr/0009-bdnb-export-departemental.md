# 0009 · Lire la BDNB depuis son export départemental

Statut : acceptée
Date : 2026-11-20

## Contexte

La Base de données nationale des bâtiments (BDNB, CSTB) réunit pour chaque groupe de bâtiments les fichiers fonciers, la BD TOPO et le lien vers le registre des copropriétés. Son API ouverte ne rend que 10 lignes par appel.

## Décision

- La BDNB est lue depuis son export CSV départemental (millésime 2026-02.b pour la Haute-Garonne, Licence Ouverte 2.0), filtré par le pipeline sur les bâtiments du territoire.
- Un bâtiment du RNB est relié à son groupe BDNB ; quand il est relié à plusieurs, c'est celui de sa plus grande construction.
- Les lots d'une copropriété viennent du registre de l'Anah, pas de la BDNB, qui les répartit entre bâtiments.
- Le pipeline contrôle qu'au moins 95 % des bâtiments ont un groupe BDNB, et 95 % des copropriétés leur ligne dans le registre.

## Options écartées

- **L'API de la BDNB** : des milliers d'appels pour un seul territoire.

## Conséquences

- Un nouveau millésime de la BDNB demande une nouvelle extraction.
- Les données décrivent parfois un groupe de bâtiments accolés : la fiche le dit.
