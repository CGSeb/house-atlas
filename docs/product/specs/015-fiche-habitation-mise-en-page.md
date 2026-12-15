# 015 · Fiche habitation : résumé et mise en page

Statut : prêt
Dépend de : 013
Vérifiée : 2026-11-20
Maquette : `docs/product/maquettes/habitation.html`

Les specs 001 à 012 citées ici sont livrées : leur comportement est décrit dans `docs/product/fonctionnalites/`, et la correspondance entre numéros et pages est dans `docs/adr/0012-documentation-fonctionnelle.md`.

## Objectif utilisateur

En ouvrant la fiche d'une adresse, je lis en quelques secondes l'essentiel et ce qui doit m'alerter, puis je vais directement au bloc qui m'intéresse.

## Critères d'acceptation

- [ ] Sous l'en-tête du site, un fil d'Ariane donne la commune et le quartier (lien vers `/carte?quartier=<code>`) ; sans quartier connu ou pour une commune non découpée, la commune seule, puis le titre est l'adresse, suivi d'une ligne de résumé : type de logement et surface, année de construction (celle des fichiers fonciers, sinon celle du DPE), quartier (« Maison de 79 m² · construite en 2000 · quartier Le Château »). Une donnée absente est omise de la ligne. Deux boutons suivent : « Voir sur la carte » et « Copier le lien » (qui annonce « Lien copié »).
- [ ] Un résumé suit le titre. Il commence par les alertes, puis cinq tuiles : étiquette énergie (en grand, avec la date du DPE), étiquette climat, logement (surface et type), construction (année et nombre de niveaux), transport le plus proche (distance, mode et nom de l'arrêt). La tuile construction prend la même année que la ligne de résumé. Une tuile sans donnée affiche la formule d'absence des specs 002 et 008 (« Aucun DPE publié », « Étiquette non renseignée », « Surface non renseignée », « Année inconnue », « Aucun arrêt Tisséo à moins de 5 km ») ; le détail d'une tuile sans donnée (niveaux, type) est omis.
- [ ] Une alerte s'affiche, dans cet ordre, pour : une exposition forte aux argiles à l'adresse (« Exposition forte au retrait-gonflement des argiles à cette adresse : le sol peut bouger et fissurer les maisons. ») ; une étiquette énergie F ou G (« Étiquette énergie G : ce logement est classé passoire énergétique (étiquette F ou G). ») ; un potentiel radon de catégorie 3 (« Potentiel radon élevé dans la commune (catégorie 3) : une mesure du radon dans le logement est conseillée. ») ; une zone de sismicité 4 ou 5 (« Sismicité moyenne dans la commune (zone 4) : des règles de construction parasismique s'appliquent. », « forte » pour la zone 5). Chaque alerte renvoie à son bloc. Sans alerte, rien ne s'affiche.
- [ ] Sur desktop (960 px et plus), la fiche a deux colonnes : à gauche, collantes, une petite carte non interactive centrée sur l'adresse (bâtiments coloriés par leur étiquette, celui de l'adresse mis en évidence, marqueur sur l'adresse ; sans bâtiment rattaché, seulement le marqueur) et le sommaire des blocs, qui marque le bloc en cours de lecture ; à droite, les blocs. Sur téléphone, une colonne : le résumé, la petite carte, puis le sommaire en onglets qui défilent horizontalement et restent en haut de l'écran.
- [ ] Les blocs suivent cet ordre : Énergie, Bâtiment, Copropriété, Services, Risques, Références. « Références » regroupe l'identifiant BAN, l'identifiant RNB, les parcelles et le quartier IRIS (avec la phrase qui explique un IRIS). Le bloc « Adresse » disparaît : l'adresse est le titre.
- [ ] La source de chaque bloc tient sur une ligne repliée (« Source : DPE – ADEME · 20/11/2026 ») et se déplie en entier ; son texte complet reste celui des specs 002, 007, 008 et 010.
- [ ] Les cas « Adresse introuvable » et « Informations indisponibles pour le moment » gardent leurs textes, dans la nouvelle mise en page.

## Données

Les données des specs 002, 007, 008, 010 et 011, sans changement côté API. La petite carte utilise les tuiles des bâtiments de la carte.

## Preuve attendue

Une recette `verify` sur le 18 Rue Floréal (alerte argiles), une adresse dont le DPE affiché est en F ou G (le 8 Avenue de Toulouse, à recouper avec `verify db`) et une adresse sans DPE, en desktop et en téléphone, avec `expect-accessible` ; le sommaire mène au bloc Risques ; « Copier le lien » annonce la copie. Les recettes des fiches `dwelling-sheet`, `building-details`, `address-risks` et `nearby-services` sont rejouées et adaptées.

## Hors périmètre

Le nouveau rendu des blocs Énergie, Bâtiment, Services et Risques (spec 016). Le bloc du quartier sur la fiche (spec 017). L'impression de la fiche.
