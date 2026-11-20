# 004 · Prix du quartier

Statut : prêt
Dépend de : 003
Vérifiée : 2026-11-20

## Objectif utilisateur

Je connais l'ordre de grandeur des prix d'un quartier, sans voir les ventes de mes voisins.

## Critères d'acceptation

- [ ] La fiche quartier montre d'abord, juste sous le nom du quartier et avant les DPE, un bloc « Prix » : le prix médian au m² des maisons, puis celui des appartements, sur les 5 années civiles de la période, chacun avec son nombre de ventes (« 3 610 €/m², sur 90 ventes »).
- [ ] Le prix médian est arrondi à la dizaine d'euros. Sous le titre du bloc : « Prix médian : la moitié des ventes s'est faite au-dessus, l'autre en dessous. »
- [ ] Un type de bien de moins de 5 ventes sur la période, 0 compris, affiche « Données insuffisantes : moins de 5 ventes sur la période. », sans prix ni nombre de ventes.
- [ ] Sous un type de bien d'au moins 5 ventes, un tableau donne le détail par année (Année, Prix médian au m², Ventes), de la plus ancienne à la plus récente. Une année de moins de 5 ventes reste une ligne qui affiche « Données insuffisantes », sans prix ni nombre.
- [ ] Si une seule année d'un type de bien est sous 5 ventes, l'année affichée qui a le moins de ventes est masquée aussi (la plus ancienne en cas d'égalité), de sorte qu'aucune valeur masquée ne se déduise du total ou des autres années.
- [ ] Le bloc indique « Source : DVF (Demandes de valeurs foncières), DGFiP, ventes de <première année> à <dernière année>. »
- [ ] Si les prix ne répondent pas alors que le reste de la fiche répond, le bloc affiche « Les prix de ce quartier sont indisponibles pour le moment. » et le reste de la fiche s'affiche. Un code IRIS inconnu garde le comportement de la spec 003 (« Quartier introuvable »).
- [ ] Aucune réponse de l'API ne contient de vente, de parcelle, de date exacte ou de coordonnée de vente.
- [ ] Le code qui lit les ventes reste dans `apps/api/src/neighbourhood-prices`.

## Données

Table `property_sale`, jointe à `parcel` et `iris_zone`.

- **Une vente** : une mutation (`mutation_id`) qui contient exactement une ligne `Maison` ou `Appartement`, avec ou sans lignes `Dépendance`, et aucune ligne `Local industriel. commercial ou assimilé`. Une mutation de plusieurs logements n'est pas comptée : son prix global ne se répartit pas.
- **Natures comptées** : `Vente`, `Vente en l'état futur d'achèvement` et `Adjudication`. `Echange`, `Expropriation` et `Vente terrain à bâtir` ne comptent pas.
- **Prix au m²** : `price` divisé par la `built_area` du logement. La vente est écartée si `price` ou `built_area` manque, si le prix est sous 1 000 €, si la surface est sous 9 m², ou si le prix au m² sort de 500 € à 20 000 €.
- **Médiane** : celle des prix au m² des ventes du groupe, pas le rapport des sommes.
- **Placement** : au point de la vente (`geom`), sinon à un point de sa parcelle (`ST_PointOnSurface`). Une vente sans l'un ni l'autre ne compte dans aucun quartier.
- **Période** : les 5 années civiles qui finissent à l'année de la vente la plus récente de toute la table, les mêmes pour tous les quartiers (2021 à 2025 sur le pilote).
- **Seuil** : 5 ventes par groupe (type de bien sur la période, ou type de bien et année). La loi n'impose pas de seuil à DVF ; il garantit la fiabilité du chiffre et qu'aucun prix n'est celui d'une seule vente (voir la vision).

## Preuve attendue

Une fiche `verify` avec un groupe affiché, un groupe sous le seuil et une année masquée, et des tests e2e de l'API qui vérifient l'absence de donnée individuelle et le masquage complémentaire des années.

## Hors périmètre

Toute liste ou carte de ventes individuelles (une future spec, voir la vision), l'estimation d'un bien, les autres types de biens (dépendances, locaux, terrains) et les territoires que DVF ne couvre pas (Alsace, Moselle, Mayotte).
