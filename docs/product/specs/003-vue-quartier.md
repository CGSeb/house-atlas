# 003 · Vue quartier sur la carte

Statut : prêt
Dépend de : rien

## Objectif utilisateur

En dézoomant, je passe des bâtiments aux quartiers. Je clique sur un quartier et une petite fiche me permet de le situer : son parc de logements, son âge et sa performance énergétique.

## Critères d'acceptation

- [ ] De la vue quartier (zoom 10 à moins de 14), la carte dessine les contours des zones IRIS chargées ; à partir du zoom 14, elle revient aux bâtiments.
- [ ] Cliquer sur un quartier le met en évidence et ouvre la fiche « Quartier sélectionné » sur la carte, sans changer de page.
- [ ] La fiche montre le nom du quartier, sa commune, le nombre de bâtiments, la répartition des étiquettes DPE et la répartition par période de construction.
- [ ] Chaque chiffre indique le nombre de DPE sur lequel il repose, et un quartier sans DPE l'annonce clairement.
- [ ] Le quartier sélectionné est dans l'URL : recharger ou partager le lien rouvre la même fiche.
- [ ] Les quartiers visibles sont aussi accessibles au clavier, et les graphiques ont une alternative textuelle.

## Données

Tables `iris_zone`, `building` et `energy_diagnosis`, agrégées par IRIS. Les contours sont servis en tuiles et les statistiques par l'API.

## Preuve attendue

Une fiche `verify` qui dézoome de la vue bâtiments à la vue quartier, clique sur un quartier de Balma, recoupe ses totaux avec `verify db`, recharge le lien, puis ouvre un quartier de Pechbusque.

## Hors périmètre

La coloration des quartiers selon un indicateur, les prix, traités par la spec 004, et les comparaisons entre communes.
