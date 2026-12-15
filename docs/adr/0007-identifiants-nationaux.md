# 0007 · Les identifiants nationaux comme clés : BAN, RNB

Statut : acceptée
Date : 2026-11-18

## Contexte

Il n'existe pas d'identifiant national du logement. Chaque source désigne les lieux à sa façon : adresse saisie, identifiant de la Base Adresse Nationale (BAN), identifiant du Référentiel national des bâtiments (RNB), référence cadastrale, coordonnées. Les jointures entre sources (étudiées dans `research/`) décident de ce que le site peut afficher sur une adresse.

## Décision

- **L'adresse** est désignée par son identifiant BAN. La fiche d'une habitation a pour adresse web `/habitations/<identifiant BAN>`.
- **Le bâtiment** est désigné par son identifiant RNB. Les autres sources de bâtiment (BDNB) s'y rattachent par cet identifiant.
- **La parcelle** est désignée par sa référence cadastrale.
- Une source qui ne donne qu'une approximation (une voie sans numéro, une adresse saisie) n'est rattachée que par une règle explicite et contrôlée, jamais par simple proximité.

## Options écartées

- **Des identifiants internes** : ils casseraient les liens partagés à chaque rechargement des données.
- **Le rattachement par coordonnées** : un point peut tomber dans le bâtiment voisin.

## Conséquences

- Les liens vers une fiche restent stables d'un chargement à l'autre tant que la BAN garde l'identifiant.
- Un DPE dont l'ADEME n'a pas su trouver le numéro reste sans adresse, sauf règle dédiée (comme pour les DPE de logements neufs).
