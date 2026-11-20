# 002 · Fiche habitation

Statut : fait
Dépend de : 001

## Objectif utilisateur

Depuis une adresse, je comprends en une page ce que les données publiques disent de cette habitation et de son bâtiment.

## Critères d'acceptation

- [x] La fiche est une page à part, à l'URL partageable `/habitations/<identifiant BAN de l'adresse>`, lisible sur une seule colonne sur téléphone. Un lien « Voir sur la carte » rouvre la carte centrée sur l'adresse.
- [x] Choisir une adresse dans la recherche centre la carte et ouvre le panneau comme le dit la spec 001 ; le panneau donne un lien « Ouvrir la fiche ». Une adresse choisie sans bâtiment ouvre un panneau « Adresse sélectionnée » avec le même lien.
- [x] Le panneau d'un bâtiment cliqué sur la carte ouvre la fiche de l'adresse choisie, sinon de sa première adresse dans l'ordre de lecture. Un bâtiment sans adresse n'a pas de lien.
- [x] Le bloc DPE montre la date du DPE (« DPE du 12/03/2024 »), le type de logement diagnostiqué (« Type de logement » : maison, appartement, immeuble), la surface arrondie au m² et les étiquettes énergie et climat. L'étiquette climat suit l'échelle officielle GES ; chaque étiquette montre sa lettre écrite, pas seulement sa couleur.
- [x] Quand le DPE vient du bâtiment et non de l'adresse, la fiche l'écrit (« DPE du bâtiment »). Quand l'adresse a plusieurs DPE, la fiche ajoute « N autres DPE publiés à cette adresse ».
- [x] La fiche montre l'année de construction, le bâtiment (son identifiant RNB), chaque parcelle de l'adresse (« Section AB, n° 123 », avec sa surface en m²) et le quartier IRIS (son nom, sa commune, et ce qu'est un IRIS en une phrase). Un IRIS d'activités ou une commune non découpée est présenté comme tel ; un IRIS divers (type D) est présenté comme « une grande zone peu habitée (parc, bois, zone portuaire…) ».
- [x] Chaque bloc nomme sa source en clair avec sa date de récupération : « Base Adresse Nationale », « Référentiel national des bâtiments », « DPE – ADEME », « Cadastre (Etalab) », « IRIS – Insee », sous la forme « Source : DPE – ADEME, données récupérées le 18/11/2026 ». Une donnée absente est annoncée par une formule propre au champ, la même que dans le panneau de la carte (« Aucun DPE publié », « Année inconnue », « Surface non renseignée », « Aucun bâtiment rattaché », « Parcelle inconnue », « Quartier inconnu », « Étiquette non renseignée », « Type non renseigné », « DPE non daté »).
- [x] Une adresse inconnue affiche une page « Adresse introuvable ». Si l'API ne répond pas, la fiche affiche « Informations indisponibles pour le moment » avec un retour à la carte, distinct de « Adresse introuvable ».
- [x] La page n'est pas indexée et ne montre aucune vente individuelle.

## Données

Tables `address`, `building`, `building_address`, `energy_diagnosis`, `parcel` et `iris_zone`.

- **Bâtiment de l'adresse** : le plus proche de l'adresse, comme dans la spec 001.
- **DPE affiché** : le dernier DPE publié pour l'adresse (`energy_diagnosis.address_id`) qui a une étiquette énergie, sinon le dernier DPE de l'adresse ; un DPE étiqueté passe donc avant un DPE plus récent sans étiquette, comme sur la carte. Sans DPE à l'adresse, le dernier DPE étiqueté de son bâtiment (`rnb_id`), celui que montre le panneau de la carte.
- **Année de construction** : l'année la plus haute indiquée parmi les DPE retenus (ceux de l'adresse, sinon ceux du bâtiment), même si le dernier DPE n'en donne pas.
- **Parcelles** : toutes celles que l'adresse cite ; une parcelle absente de l'extrait du cadastre est listée sans surface.
- **Quartier** : la zone IRIS qui contient le point de l'adresse. Sa commune affichée est la ville de l'adresse dans la Base Adresse Nationale.
- **Date des sources** : la date de récupération de chaque source (`retrievedOn` de ses tables dans le manifeste).

## Preuve attendue

Une fiche `verify` avec une adresse complète, une adresse dont le DPE vient de son bâtiment, une adresse à plusieurs DPE, une adresse sans DPE et une adresse inconnue, chaque valeur étant recoupée avec `verify db`.

## Hors périmètre

L'estimation de prix, le calcul de DPE et les comparaisons entre habitations. Le détail de chacun des DPE d'une adresse. Le lien de la fiche vers la fiche du quartier, à ajouter une fois la spec 003 faite.
