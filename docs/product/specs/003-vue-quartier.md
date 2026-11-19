# 003 · Vue quartier sur la carte

Statut : fait
Dépend de : rien

## Objectif utilisateur

En dézoomant, je passe des bâtiments aux quartiers. Je clique sur un quartier et une petite fiche me permet de le situer : son parc de logements, son âge et sa performance énergétique.

## Critères d'acceptation

- [x] De la vue quartier (zoom 10 à moins de 14), la carte dessine les contours des zones IRIS chargées ; à partir du zoom 14, elle revient aux bâtiments.
- [x] Cliquer sur un quartier le met en évidence et ouvre la fiche « Quartier sélectionné » sur la carte, sans changer de page. Un seul panneau est ouvert à la fois : choisir un quartier ferme le panneau du bâtiment ou de l'adresse, et choisir un bâtiment ou une adresse ferme la fiche du quartier.
- [x] La fiche montre le nom du quartier, sa commune, le nombre de bâtiments, la répartition des étiquettes DPE et la répartition par période de construction : avant 1949, 1949 à 1974, 1975 à 2000, 2001 à 2012, 2013 et après (les périodes des filtres de la carte, spec 005).
- [x] Chaque chiffre indique le nombre de DPE sur lequel il repose (« sur 417 DPE », « sur 260 DPE indiquant l'année »), et un quartier sans DPE l'annonce clairement : « Aucun DPE publié dans ce quartier : sa performance énergétique et l'âge de ses logements sont inconnus. » Si aucun DPE n'indique l'étiquette ou l'année, la répartition concernée le dit (« Aucun DPE de ce quartier n'indique d'étiquette énergie. », « Aucun DPE de ce quartier n'indique l'année de construction. »).
- [x] Le quartier sélectionné est dans l'URL (`/?quartier=<code IRIS>`, à côté de la position de la carte) : recharger ou partager le lien rouvre la même fiche. Un code inconnu ouvre la fiche avec « Quartier introuvable », distinct d'une panne de l'API.
- [x] Les quartiers visibles sont aussi accessibles au clavier, et les graphiques ont une alternative textuelle. La liste « Quartiers visibles » donne chaque quartier avec sa commune (« Centre Ancien – Balma »), sans limite de nombre ; elle forme un seul arrêt de tabulation et se parcourt avec les flèches, Début et Fin. Le quartier choisi y est marqué comme actuel ; on le ferme avec « Fermer ».

## Données

Tables `iris_zone`, `building`, `address` et `energy_diagnosis`, agrégées par IRIS. Les contours sont servis en tuiles et les statistiques par l'API.

- **Placement d'un DPE** : au point de son bâtiment (`rnb_id`) s'il en a un, sinon au point de son adresse. Un DPE sans l'un ni l'autre ne compte dans aucun quartier.
- **DPE comptés** : tous les DPE publiés, sans dédoublonnage ; il n'existe pas d'identifiant de logement, et garder un DPE par adresse écraserait les immeubles.
- **Nombre de bâtiments** : tous les bâtiments du RNB dont le point est dans la zone, habités ou non.
- **Commune** : la ville la plus fréquente parmi les adresses BAN du code commune de l'IRIS, sinon « Commune <code> ».

## Preuve attendue

Une fiche `verify` qui dézoome de la vue bâtiments à la vue quartier, clique sur un quartier de Balma, recoupe ses totaux avec `verify db`, recharge le lien, puis ouvre un quartier de Pechbusque.

## Hors périmètre

La coloration des quartiers selon un indicateur, les prix, traités par la spec 004, et les comparaisons entre communes.
