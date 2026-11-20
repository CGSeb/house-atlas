# 007 · Risques de l'adresse

Statut : fait
Dépend de : 002
Vérifiée : 2026-11-20

## Objectif utilisateur

Depuis la fiche d'une habitation, je sais à quels risques elle est exposée et ce que sa commune a déjà subi, en distinguant ce qui est connu à l'adresse de ce qui ne l'est qu'à la commune.

## Critères d'acceptation

- [x] La fiche habitation montre un bloc « Risques » entre le bloc DPE et le bloc des parcelles. Ses parties suivent cet ordre : argiles, sismicité, radon, risques naturels recensés, risques technologiques recensés, plans de prévention, catastrophes naturelles.
- [x] Argiles : « Retrait-gonflement des argiles, à l'adresse : exposition forte » (ou « moyenne », « faible »). Une adresse hors de toute zone affiche « Aucune zone d'exposition cartographiée à l'adresse ». Explication : « Un sol argileux gonfle quand il est humide et se rétracte quand il sèche, ce qui peut fissurer les maisons. »
- [x] Sismicité : « Zone de sismicité de la commune : 1 – très faible » (2 – faible, 3 – modérée, 4 – moyenne, 5 – forte). Explication : « La France est découpée en 5 zones de sismicité, qui fixent les règles de construction parasismique. »
- [x] Radon : « Potentiel radon de la commune : 1 – faible » (2 – faible, avec des facteurs qui peuvent faciliter son arrivée dans les bâtiments ; 3 – significatif). Explication : « Le radon est un gaz radioactif naturel qui sort du sol et peut s'accumuler dans les bâtiments. »
- [x] Risques recensés pour la commune : deux listes, « Risques naturels » et « Risques technologiques », une ligne par famille dans l'ordre de son code. Une famille qui a des sous-types les donne après deux-points, avec une minuscule (« Inondation : par une crue à débordement lent de cours d'eau, par remontées de nappes naturelles »). Séisme et radon n'y figurent pas, puisqu'ils ont leur propre ligne.
- [x] Plans de prévention de la commune : une ligne par plan en vigueur ou en cours d'élaboration, avec son nom, ses risques et son état (« PPR Hers-Mort aval – Inondation – approuvé le 09/11/2007 », « … – en cours d'élaboration »). Explication : « Un plan de prévention des risques (PPR) délimite les zones exposées et y fixe des règles de construction. »
- [x] Catastrophes naturelles : une ligne par type d'événement, avec le nombre d'arrêtés depuis 1982 et la date du plus récent (« Sécheresse : 13 arrêtés, le dernier publié le 10/06/2023 »), de l'arrêté le plus récent au plus ancien. Explication : « Un arrêté de catastrophe naturelle reconnaît qu'un événement a causé des dégâts exceptionnels dans la commune ; il permet aux sinistrés d'être indemnisés par leur assurance. »
- [x] Chaque ligne dit son échelle : « à l'adresse » pour les argiles, « de la commune » ou « pour la commune » pour tout le reste.
- [x] Le bloc précise : « Ces informations ne remplacent pas l'état des risques obligatoire lors d'une vente ou d'une location. » Il donne un lien « Voir le rapport Géorisques de cette adresse », qui s'ouvre dans un nouvel onglet sur georisques.gouv.fr, au point de l'adresse, et l'annonce par « (nouvel onglet) ».
- [x] Le bloc indique « Source : Géorisques (BRGM, ministère de la Transition écologique), données récupérées le <date> ».
- [x] Une donnée absente est annoncée par une formule propre : « Zone de sismicité non renseignée », « Potentiel radon non renseigné », « Aucun risque naturel recensé pour la commune », « Aucun risque technologique recensé pour la commune », « Aucun plan de prévention des risques pour la commune », « Aucun arrêté de catastrophe naturelle publié pour la commune ».
- [x] Si les risques ne répondent pas alors que le reste de la fiche répond, le bloc affiche « Les risques de cette adresse sont indisponibles pour le moment. » et le reste de la fiche s'affiche. Une adresse inconnue garde le comportement de la spec 002 (« Adresse introuvable »).

## Données

Nouvelles tables remplies par le pipeline pour les communes de l'extrait, jointes à `address` par `commune_code` et, pour les argiles, par le point de l'adresse.

- **Argiles** : les zones d'exposition au retrait-gonflement des argiles du BRGM (couche WFS `ms:ALEARG_REALISE` de `mapsref.brgm.fr/wxs/georisques/risques`), découpées aux communes de l'extrait, avec une marge d'environ 100 m, car le contour IRIS est simplifié. Sa classe `id` vaut 1 (faible), 2 (moyenne) ou 3 (forte). L'exposition de l'adresse est celle de la zone qui contient son point ; si plusieurs zones le contiennent, la plus forte.
- **Sismicité et radon** : la zone de sismicité (1 à 5) et la classe de potentiel radon (1 à 3) de chaque commune, par l'API Géorisques (`/api/v1/zonage_sismique` et `/api/v1/radon`, sans jeton).
- **Risques recensés** : le fichier `ddrm_risq` de l'archive GASPAR (`files.georisques.fr/GASPAR/gaspar.zip`). Un code à deux chiffres est une famille, un code à trois chiffres un sous-type de la famille de ses deux premiers chiffres ; une famille dont seul un sous-type est recensé s'affiche quand même, sous son nom de la nomenclature. Familles naturelles : 11, 12, 14, 15, 16 et 17 (13 séisme et 18 radon ont leur ligne). Familles technologiques : 21 à 25 et 31 à 34 ; le code `AUTRE` s'affiche en dernier des risques technologiques, « Autre risque ».
- **Plans de prévention** : les fichiers `pprn` (naturels), `pprt` (technologiques) et `pprm` (miniers) de GASPAR. Un plan est une procédure (`CODE PROCEDURE`) par commune ; ses risques sont les libellés distincts de ses lignes (`LIBELLE RISQUE 2`). État `Opposable` : « approuvé le <APPROBATION> », ou « en vigueur » sans date d'approbation ; état `Prescrit` : « en cours d'élaboration » ; état `Caduque` ou vide : non affiché. Le nom est `LIBELLE PROCEDURE`, sans les espaces en trop. Les plans naturels passent avant les technologiques et miniers, chaque groupe par date d'approbation, la plus récente d'abord.
- **Catastrophes naturelles** : le fichier `catnat` de GASPAR. Un arrêté compte une fois par commune et par type (`id_gaspar`, `code_commune`, `num_risque_jo`), à sa date de publication au Journal officiel (`date_publication_jo`). Le type s'affiche avec son libellé du Journal officiel, en minuscules sauf la première lettre (« Inondations et/ou coulées de boue »), pour chacun des 21 types de la nomenclature.
- **Rapport Géorisques** : `https://www.georisques.gouv.fr/mes-risques/connaitre-les-risques-pres-de-chez-moi/rapport2?typeForm=adresse&codeInsee=<commune>&lon=<longitude>&lat=<latitude>&adresse=<libellé de l'adresse>`.
- **Date des sources** : la date de récupération de chaque source (`retrievedOn` de ses tables dans le manifeste).
- **Contrôles** : chaque commune de l'extrait a une zone de sismicité et une classe radon ; chaque zone d'argiles a une géométrie valide.

## Preuve attendue

Une fiche `verify` avec une adresse en exposition forte ou moyenne aux argiles, une adresse hors zone d'argiles, la commune de Balma (arrêtés de catastrophe naturelle, PPR inondation et argiles, rupture de barrage parmi les risques technologiques) et celle de Pechbusque, chaque valeur étant recoupée avec `verify db`. Des tests e2e de l'API sur le bloc complet et sur chaque donnée absente.

## Hors périmètre

Une couche des risques sur la carte et un bloc risques sur la fiche quartier. Les installations classées, sites Seveso et sols pollués proches de l'adresse, et le bruit. Le zonage réglementaire d'un PPR à l'adresse (zone rouge ou bleue). Les PPR caducs. La liste détaillée des arrêtés de catastrophe naturelle. La production d'un état des risques réglementaire.
