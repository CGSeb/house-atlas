# Prix du quartier

Je connais l'ordre de grandeur des prix d'un quartier, sans voir les ventes de mes voisins.

## Le bloc « Prix de vente »

- Le bloc « Prix de vente » est le premier bloc de la [page du quartier](page-quartier.md). L'en-tête de la page, le panneau « Vous regardez » de la carte et le bloc Quartier de la [fiche habitation](fiche-habitation.md) reprennent en chiffres le prix médian au m² des maisons et celui des appartements sur la période, avec leur nombre de ventes (« 3 610 €/m², sur 90 ventes »), ou « Données insuffisantes ». Le panneau d'un quartier sur la [carte](quartiers.md) met en avant le prix d'une maison (« 3 960 € le m² ») et son nombre de ventes, puis celui d'un appartement ; la liste « Quartiers visibles » donne le prix d'une maison.
- Sous le titre : « Prix médian : la moitié des ventes s'est faite au-dessus, l'autre en dessous. »
- Un graphique trace le prix médian au m² par année, une courbe pour les maisons et une pour les appartements. Une année sous 5 ventes n'a pas de point et coupe la courbe ; une ligne sous le graphique le rappelle : « Une année sans point compte moins de 5 ventes. »
- Au survol, au toucher ou au clavier (une zone par année, parcourue avec Tab), une ligne verticale marque l'année et une infobulle donne, pour chaque type de bien, le prix et le nombre de ventes, ou « moins de 5 ventes ».
- Sans aucune année d'au moins 5 ventes, le graphique est remplacé par « Données insuffisantes : aucune année ne compte 5 ventes. »
- Sous le graphique, « Voir le détail par année » déplie, pour chaque type de bien, son prix sur la période et un tableau par année (Année, Prix médian au m², Ventes), de la plus ancienne à la plus récente.
- Le bloc finit par « Source : DVF (Demandes de valeurs foncières), DGFiP, ventes de <première année> à <dernière année>. »

## Ce qui compte comme une vente

- Une vente d'une seule maison ou d'un seul appartement, avec ou sans dépendances (garage, cave). Une vente de plusieurs logements ne compte pas : son prix global ne se répartit pas entre eux. Une vente qui comprend un local commercial ou industriel ne compte pas non plus.
- Les ventes classiques, les ventes sur plan et les adjudications. Les échanges, les expropriations et les ventes de terrain à bâtir ne comptent pas.
- Le prix au m² est le prix divisé par la surface habitable. Une vente est écartée si l'un des deux manque, si le prix est sous 1 000 €, si la surface est sous 9 m², ou si le prix au m² sort de 500 € à 20 000 €.
- Une vente compte dans le quartier où elle se situe, ou à défaut dans celui de sa parcelle.

## Calcul

- **Prix médian** : la médiane des prix au m² des ventes, arrondie à la dizaine d'euros.
- **Période** : les 5 années civiles qui finissent à l'année de la vente la plus récente connue, les mêmes pour tous les quartiers.

## Seuils et masquage

Aucun prix affiché n'est celui d'une seule vente, et aucun prix masqué ne peut se retrouver par calcul.

- Un type de bien qui a moins de 5 ventes sur la période, 0 compris, affiche « Données insuffisantes : moins de 5 ventes sur la période. », sans prix ni nombre de ventes, et sans détail par année.
- Une année qui a moins de 5 ventes reste une ligne du tableau, qui affiche « Données insuffisantes », sans prix ni nombre.
- Si une seule année d'un type de bien est sous ce seuil, l'année affichée qui a le moins de ventes est masquée aussi (la plus ancienne en cas d'égalité) : sinon, l'année masquée se déduirait du total et des autres années.

Le seuil de 5 ventes n'est pas imposé par la loi : c'est un choix de fiabilité, détaillé dans [`vision.md`](../vision.md) et l'[ADR 0005](../../adr/0005-pas-de-vente-individuelle.md).

## Messages

| Situation                                                   | Ce qui s'affiche                                               |
| ----------------------------------------------------------- | -------------------------------------------------------------- |
| Les prix ne répondent pas, mais le reste de la fiche répond | « Les prix de ce quartier sont indisponibles pour le moment. » |
| Quartier inconnu                                            | « Quartier introuvable »                                       |

## Limites

- Aucune liste ni carte des ventes individuelles.
- Pas d'estimation d'un bien.
- Les autres biens (dépendances seules, locaux, terrains) ne sont pas traités.
- DVF ne couvre ni l'Alsace, ni la Moselle, ni Mayotte.
