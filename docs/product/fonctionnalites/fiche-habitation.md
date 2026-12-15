# Fiche habitation

Depuis une adresse, je comprends en une page ce que les données publiques disent de cette habitation et de son bâtiment.

## Accès

- Chaque adresse du territoire couvert a sa propre page, à une adresse web partageable qui reprend l'identifiant de l'adresse dans la Base Adresse Nationale.
- On y arrive :
  - par le lien « Ouvrir la fiche » du panneau d'un bâtiment ou d'une adresse sur la [carte](carte.md). Pour un bâtiment cliqué, c'est la fiche de l'adresse choisie dans la recherche, sinon de sa première adresse dans l'ordre de lecture ;
  - par la [recherche](recherche-adresse.md), depuis toute page qui n'est pas la carte.
- « Voir sur la carte » rouvre la carte centrée sur l'adresse.
- Sur téléphone, la fiche se lit sur une seule colonne.

## Blocs, dans l'ordre

### Bâtiment

- L'identifiant du bâtiment dans le Référentiel national des bâtiments (RNB).
- Puis, dans cet ordre :
  - **Usage** : « habitat individuel », « habitat collectif », « bureaux, commerces ou services », « activité industrielle » ou « dépendance (garage, abri…) ».
  - **Année de construction (fichiers fonciers)**.
  - **Murs** et **Toit** : les matériaux en minuscules, reliés par « et » (« béton et briques », « tuiles et zinc ou aluminium »). L'aggloméré s'écrit « aggloméré (parpaings) ».
  - **Niveaux** : « 1 niveau (plain-pied) », « 2 niveaux (rez-de-chaussée + 1 étage) ».
  - **Hauteur** : arrondie au mètre, « environ 6 m ». Une hauteur invraisemblable, de moins de 1,5 m par niveau, est « non renseignée » ; le nombre de niveaux reste affiché.
  - **Logements** : « 1 logement », « 12 logements », « Aucun logement recensé ».
- Quand ces informations décrivent un groupe de bâtiments accolés, le bloc le dit d'abord : « Ces informations portent sur un ensemble de 3 bâtiments accolés. » La hauteur reste celle du bâtiment de l'adresse.
- Source : « Référentiel national des bâtiments ; BDNB (CSTB), à partir des fichiers fonciers (DGFiP) et de la BD TOPO (IGN) ».

### Copropriété

- Pour la copropriété immatriculée du bâtiment : son nom d'usage tel que publié, son numéro d'immatriculation, ses lots (« 44 lots, dont 18 d'habitation et 26 de stationnement »), sa période de construction (« de 1975 à 1993 », « avant 1949 », « depuis 2011 »), son type de syndic (« syndic professionnel », « syndic bénévole ») et l'état de son mandat (« Mandat en cours », « Pas de mandat en cours », « Mandat expiré sans successeur déclaré », « Mandat expiré avec successeur déclaré »).
- Le nom du syndic n'est jamais affiché, même quand c'est une entreprise.
- Le bloc explique toujours : « Toute copropriété qui compte des logements doit être immatriculée au registre national des copropriétés. »
- Source : « Registre national d'immatriculation des copropriétés (Anah), fichier du 3e trimestre 2025 ».

### DPE

- La date du DPE (« DPE du 12/03/2024 », ou « DPE de logement neuf du 06/12/2023 »), le type de logement diagnostiqué (maison, appartement, immeuble), la surface arrondie au m² et les étiquettes énergie et climat. L'étiquette climat suit l'échelle officielle des gaz à effet de serre ; chaque étiquette montre sa lettre.
- L'année de construction indiquée par les DPE. Elle peut différer de celle du bloc Bâtiment : chacune nomme sa source.
- Quand le DPE vient du bâtiment et non de l'adresse, la fiche l'écrit : « DPE du bâtiment ».
- Quand l'adresse a plusieurs DPE : « N autres DPE publiés à cette adresse ».
- Source : « DPE – ADEME ».

### Risques et services

- Le bloc [Risques](risques-adresse.md).
- Le bloc [Services à proximité](services-proximite.md).

### Parcelles

Chaque parcelle cadastrale citée par l'adresse (« Section AB, n° 123 »), avec sa surface en m². Une parcelle absente du cadastre est listée sans surface. Source : « Cadastre (Etalab) ».

### Quartier

Le quartier IRIS de l'adresse, son nom, sa commune et ce qu'est un IRIS en une phrase. Un IRIS d'activités ou une commune non découpée est présenté comme tel ; un IRIS divers est présenté comme « une grande zone peu habitée (parc, bois, zone portuaire…) ». Source : « IRIS – Insee ».

Chaque source est suivie de sa date : « Source : DPE – ADEME, données récupérées le 18/11/2026 ».

## Quel DPE est affiché

- **Le DPE de l'adresse** : le dernier DPE publié pour l'adresse qui a une étiquette énergie, sinon le dernier DPE de l'adresse. Un DPE étiqueté passe donc avant un DPE plus récent sans étiquette, comme sur la carte.
- **Sinon, le DPE du bâtiment** : sans DPE à l'adresse, le dernier DPE étiqueté de son bâtiment, celui que montre le panneau de la carte.
- **Année de construction du bloc DPE** : la plus récente indiquée parmi les DPE retenus (ceux de l'adresse, sinon ceux du bâtiment), même si le dernier DPE n'en donne pas.
- **Logements neufs** : les DPE de logements neufs sont des DPE comme les autres. Ils peuvent être le DPE affiché, comptent dans « N autres DPE », dans l'année de construction, sur la carte et dans les statistiques des quartiers.
- **DPE neufs mal localisés** : l'ADEME situe parfois un DPE neuf sur une rue sans son numéro. Il est alors rattaché à l'adresse de cette rue qui porte le numéro saisi dans le DPE (« 17bis », « 12 B » ; « 12-14 » donne 12), à condition que cette adresse existe et que l'adresse saisie nomme bien la rue, à une faute de frappe près. Il se comporte ensuite comme tout DPE de son adresse, sans que la fiche signale comment il a été rattaché. Comme tout DPE connu seulement par son adresse, il n'apparaît pas sur la carte.

## Messages

| Situation                           | Ce qui s'affiche                                                                                                                                            |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Aucun DPE                           | « Aucun DPE publié »                                                                                                                                        |
| Pas d'année                         | « Année inconnue »                                                                                                                                          |
| Pas de surface                      | « Surface non renseignée »                                                                                                                                  |
| Pas d'étiquette, de type, de date   | « Étiquette non renseignée », « Type non renseigné », « DPE non daté »                                                                                      |
| Pas de bâtiment                     | « Aucun bâtiment rattaché », dans les blocs Bâtiment et Copropriété                                                                                         |
| Bâtiment inconnu de la BDNB         | « Aucune donnée de la BDNB pour ce bâtiment », à la place des lignes du bloc Bâtiment                                                                       |
| Ligne du bloc Bâtiment manquante    | « Usage non renseigné », « Matériau non renseigné », « Nombre de niveaux non renseigné », « Hauteur non renseignée », « Nombre de logements non renseigné » |
| Pas de copropriété immatriculée     | « Aucune copropriété immatriculée n'est rattachée à ce bâtiment. »                                                                                          |
| Ligne du bloc Copropriété manquante | « Période de construction non renseignée », « Type de syndic non renseigné »                                                                                |
| Pas de parcelle, pas de quartier    | « Parcelle inconnue », « Quartier inconnu »                                                                                                                 |
| Adresse inconnue                    | Une page « Adresse introuvable »                                                                                                                            |
| Le service ne répond pas            | « Informations indisponibles pour le moment », avec un retour à la carte                                                                                    |

Ces formules sont les mêmes que dans le panneau de la carte.

## Limites

- Pas d'estimation de prix, ni de calcul de DPE, ni de comparaison entre habitations.
- Pas de détail de chacun des DPE d'une adresse.
- Ni propriétaire, ni nom de syndic : aucune donnée n'identifie une personne.
- Pas de surface ni de nombre de pièces par logement.
- Les DPE de l'ancienne méthode (avant juillet 2021) ne sont pas repris.
- La page n'est pas indexée et ne montre aucune vente.
