# 010 · Fiche habitation enrichie

Statut : fait
Dépend de : 002
Vérifiée : 2026-11-20

## Objectif utilisateur

Depuis la fiche d'une habitation, je sais comment son bâtiment est construit (matériaux, niveaux, hauteur, logements), s'il est en copropriété, et je vois le DPE d'un logement neuf.

## Critères d'acceptation

- [x] Le bloc « Bâtiment » garde l'identifiant RNB et donne, dans cet ordre : « Usage », « Année de construction (fichiers fonciers) », « Murs », « Toit », « Niveaux », « Hauteur », « Logements ». Un bloc « Copropriété » le suit, avant le bloc DPE.
- [x] Usage : « habitat individuel », « habitat collectif », « bureaux, commerces ou services », « activité industrielle » ou « dépendance (garage, abri…) ».
- [x] Murs et toit : les matériaux en minuscules, reliés par « et » dans l'ordre de la source (« béton et briques », « tuiles et zinc ou aluminium »). Aggloméré s'écrit « aggloméré (parpaings) », zinc aluminium « zinc ou aluminium », autres « autre matériau ».
- [x] Niveaux : « 1 niveau (plain-pied) », « 2 niveaux (rez-de-chaussée + 1 étage) », « 5 niveaux (rez-de-chaussée + 4 étages) ». Hauteur : arrondie au mètre, « environ 6 m » ; « Hauteur non renseignée » quand elle donne moins de 1,5 m par niveau. Logements : « 1 logement », « 12 logements », « Aucun logement recensé » pour 0.
- [x] Quand le groupe de bâtiments de la BDNB réunit plusieurs bâtiments du RNB, le bloc l'écrit avant ces lignes : « Ces informations portent sur un ensemble de 3 bâtiments accolés. ». La hauteur, elle, est celle du bâtiment de l'adresse.
- [x] Le bloc DPE garde son année de construction, celle des DPE : les deux années peuvent différer, chacune nomme sa source.
- [x] Le bloc « Copropriété » donne, pour la copropriété immatriculée du bâtiment : son nom d'usage tel que publié, son numéro d'immatriculation, ses lots (« 44 lots, dont 18 d'habitation et 26 de stationnement »), sa période de construction (« de 1975 à 1993 », « avant 1949 », « depuis 2011 »), son type de syndic (« syndic professionnel », « syndic bénévole ») et son mandat (« Mandat en cours », « Pas de mandat en cours », « Mandat expiré sans successeur déclaré », « Mandat expiré avec successeur déclaré »). Le nom du syndic n'est jamais affiché.
- [x] Sans copropriété immatriculée, le bloc affiche « Aucune copropriété immatriculée n'est rattachée à ce bâtiment. ». Sans bâtiment rattaché, il affiche « Aucun bâtiment rattaché ». Dans tous les cas, il explique : « Toute copropriété qui compte des logements doit être immatriculée au registre national des copropriétés. »
- [x] Le DPE affiché peut être celui d'un logement neuf, choisi par la même règle que les autres (spec 002) ; la fiche l'écrit alors : « DPE de logement neuf du 06/12/2023 ». Les DPE neufs comptent aussi dans « N autres DPE publiés à cette adresse », dans l'année de construction du bloc DPE, sur la carte et ses filtres (spec 005) et dans les statistiques DPE de la fiche quartier (spec 003), qui lisent les mêmes DPE.
- [x] Une donnée absente est annoncée par une formule propre : « Usage non renseigné », « Année inconnue », « Matériau non renseigné », « Nombre de niveaux non renseigné », « Hauteur non renseignée », « Nombre de logements non renseigné », « Période de construction non renseignée », « Type de syndic non renseigné ». Un bâtiment sans groupe dans la BDNB affiche « Aucune donnée de la BDNB pour ce bâtiment » à la place de ces lignes.
- [x] Le bloc « Bâtiment » indique « Sources : Référentiel national des bâtiments ; BDNB (CSTB), à partir des fichiers fonciers (DGFiP) et de la BD TOPO (IGN), données récupérées le <date> ». Le bloc « Copropriété » indique « Source : Registre national d'immatriculation des copropriétés (Anah), fichier du 3e trimestre 2025, données récupérées le <date> ».

## Données

Nouvelles tables remplies par le pipeline pour les bâtiments de l'extrait, jointes à `building` par `rnb_id`. Le DPE neuf entre dans `energy_diagnosis`.

- **BDNB** : export CSV du département 31, millésime 2026-02.b (`open-data.s3.fr-par.scw.cloud`, Licence Ouverte 2.0). L'API Open ne rend que 10 lignes par appel : l'export départemental est la source.
- **Bâtiment vers groupe** : `rel_batiment_construction_rnb` relie un `rnb_id` à un `batiment_construction_id`, `batiment_construction` le relie à son `batiment_groupe_id`. Un bâtiment RNB relié à plusieurs groupes prend celui de la construction à la plus grande surface (`s_geom_cstr`). Le nombre de bâtiments accolés est le nombre de `rnb_id` reliés au groupe.
- **Fichiers fonciers** (`batiment_groupe_ffo_bat`, par groupe) : `usage_niveau_1_txt` (`Résidentiel individuel`, `Résidentiel collectif`, `Tertiaire & Autres`, `Secondaire`, `Dépendance`, dans l'ordre des libellés d'usage ci-dessus), `annee_construction`, `mat_mur_txt` et `mat_toit_txt`, `nb_niveau`, `nb_log`.
- **Matériaux** : murs `AGGLOMERE`, `BETON`, `BOIS`, `BRIQUES`, `MEULIERE`, `PIERRE`, `AUTRES` ; toit `ARDOISES`, `BETON`, `TUILES`, `ZINC ALUMINIUM`, `AUTRES` ; seuls ou par deux, séparés par « - ». `INDETERMINE` ou vide : « Matériau non renseigné ».
- **Niveaux** : `nb_niveau` vaut 1 pour un rez-de-chaussée seul ; 0 ou vide : « Nombre de niveaux non renseigné ».
- **Hauteur** (`batiment_construction.hauteur`, mesurée par l'IGN, par construction) : la plus grande des constructions reliées au bâtiment RNB. Une hauteur fictive (`fictive_hauteur_cstr = 1`), nulle ou vide est « non renseignée ». Une hauteur invraisemblable, de moins de 1,5 m par niveau (`nb_niveau` supérieur à 0 et hauteur / `nb_niveau` < 1,5), l'est aussi ; le nombre de niveaux reste affiché.
- **Copropriété** : le numéro `numero_immat_principal` de `batiment_groupe_rnc` pour le groupe du bâtiment, puis la ligne de ce numéro (`numero_d_immatriculation`) dans le fichier du registre de l'Anah sur data.gouv.fr (« Fichier T3 2025 », le plus récent publié). Les lots viennent du registre, pas de la BDNB, qui les répartit entre bâtiments. Lots : `nombre_total_de_lots`, `nombre_de_lots_a_usage_d_habitation`, `nombre_de_lots_de_stationnement`. Période : `periode_de_construction` (`AVANT_1949`, `DE_1949_A_1960`, `DE_1961_A_1974`, `DE_1975_A_1993`, `DE_1994_A_2000`, `DE_2001_A_2010`, `A_COMPTER_DE_2011` ; `NON_CONNUE` ou `non renseigné` : non renseignée). Syndic : `type_de_syndic_benevole_professionnel_non_connu`, `non connu` donnant « Type de syndic non renseigné ». Mandat : `mandat_en_cours_dans_la_copropriete`. Un numéro absent du registre ne donne pas de copropriété.
- **DPE neufs** : jeu ADEME `dpe02neuf` (Licence Ouverte 2.0), mêmes colonnes et même traitement que `dpe03existant` (DPE remplacés retirés), avec une colonne qui distingue le neuf de l'existant. Un `identifiant_ban` qui ne désigne qu'une voie (sans numéro) ne rattache pas le DPE à une adresse : il ne compte que par son `id_rnb`.
- **Date des sources** : la date de récupération de chaque source (`retrievedOn` de ses tables dans le manifeste).
- **Contrôles** : au moins 95 % des bâtiments de l'extrait ont un groupe BDNB ; au moins 95 % des numéros de copropriété de la BDNB se trouvent dans le registre ; le nombre de DPE neufs rattachés à une adresse ou à un bâtiment ne baisse pas de plus de 1 % par rapport à l'extraction du 20/11/2026 (265 sur 488, soit 54,3 %) : c'est un garde-fou contre une régression, et une autre spec rattachera les autres.

## Preuve attendue

Une fiche `verify` avec une maison de Pechbusque (matériaux, niveaux, hauteur, sans copropriété), une adresse d'immeuble de Balma en copropriété, une maison accolée à d'autres (« ensemble de N bâtiments accolés »), une adresse dont le DPE affiché est un DPE neuf, et un bâtiment sans données de la BDNB, chaque valeur étant recoupée avec `verify db`. Des tests e2e de l'API sur le bâtiment complet, la copropriété, son absence et un DPE neuf.

## Hors périmètre

Les propriétaires et le nom du syndic, même d'une entreprise : aucune donnée n'identifie une personne. Les autres colonnes du registre (date d'immatriculation, règlement, résidence-services, ASL et AFUL) et ses arrêtés. Ces informations sur la carte, son panneau et la fiche quartier. Les données de la BDNB déjà couvertes par d'autres sources (DPE, ventes, risques). La surface et les pièces des logements. Le détail des DPE d'un immeuble neuf, logement par logement. Les DPE de l'ancienne méthode (avant juillet 2021) et le diagnostic de logements sociaux (RPLS).
