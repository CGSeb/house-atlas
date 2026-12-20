# Fiche habitation

Depuis une adresse, je lis en quelques secondes l'essentiel et ce qui doit m'alerter, puis je vais directement au bloc qui m'intéresse.

## Accès

- Chaque adresse du territoire couvert a sa propre page, à une adresse web partageable qui reprend l'identifiant de l'adresse dans la Base Adresse Nationale.
- On y arrive :
  - par le lien « Ouvrir la fiche » du panneau d'un bâtiment ou d'une adresse sur la [carte](carte.md). Pour un bâtiment cliqué, c'est la fiche de l'adresse choisie dans la recherche, sinon de sa première adresse dans l'ordre de lecture ;
  - par la [recherche](recherche-adresse.md), depuis toute page qui n'est pas la carte.

## En-tête de la fiche

- L'en-tête de la fiche remplace celui du site. La marque « House Atlas » (une flèche sur petit écran) ramène à l'accueil. La loupe ouvre la recherche en plein écran.
- Le titre garde seulement la rue et le numéro (« 18 Rue Floréal »). Si le libellé ne se termine pas par une virgule suivie du code postal et de la commune, il reste entier. L'onglet du navigateur garde toujours l'adresse complète.
- Une phrase résume ce qui est connu, sans point final. Par exemple, « Maison de 79 m², construite en 2000, quartier Le Château, Balma ». S'il ne reste que la commune, on lit « Pechbusque ». Sans information, la ligne disparaît.
- Les noms du [quartier](page-quartier.md) et de la [commune](page-commune.md) ouvrent leurs pages. Pour une commune que l'Insee ne découpe pas en quartiers, seule la commune est proposée. Sans quartier connu, le nom de la commune apparaît sans lien.
- Le bandeau d'indisponibilité du service se place sous cet en-tête, avant les alertes et les tuiles. Pendant le chargement et en cas d'erreur, la fiche garde l'en-tête commun et le bandeau éventuel juste dessous.
- Pour une adresse d'immeuble (voir « Quel DPE est affiché »), la ligne commence par l'immeuble et ses logements : « Immeuble de 24 logements, logements de 62 à 223 m², construit en 1750, quartier Saint-Rome, Toulouse ». Le nombre de logements est celui du bloc Bâtiment, affiché seulement s'il vaut au moins 2, s'il décrit le bâtiment seul (pas un groupe de bâtiments accolés) et s'il n'est pas plus petit que le nombre d'appartements diagnostiqués ; sinon la ligne commence par « Immeuble ». Les surfaces sont celles des appartements diagnostiqués : « logements de 62 à 223 m² », « logement de 105 m² » quand elles sont toutes égales, rien sans surface. L'année s'écrit toujours au masculin (« construit en »).
- L'année de construction est celle des fichiers fonciers (bloc Bâtiment), sinon celle des DPE.
- Deux boutons : « Voir sur la carte » rouvre la carte inclinée à 50°, centrée sur l'adresse ; « Copier le lien » copie l'adresse de la fiche et annonce « Lien copié ». Si le navigateur refuse la copie, la fiche le dit et invite à copier l'adresse de la page depuis le navigateur.

## Résumé

Sous le titre, le résumé commence par les alertes, puis cinq tuiles.

### Alertes

Une alerte s'affiche, dans cet ordre, pour :

1. une exposition forte aux argiles à l'adresse : « Exposition forte au retrait-gonflement des argiles à cette adresse : le sol peut bouger et fissurer les maisons. » ;
2. une étiquette énergie F ou G : « Étiquette énergie G : ce logement est classé passoire énergétique (étiquette F ou G). ». Pour un immeuble :
   - avec un DPE de l'immeuble étiqueté F ou G : « Étiquette énergie G : cet immeuble est classé passoire énergétique (étiquette F ou G). » ; un DPE de l'immeuble étiqueté de A à E ne donne pas d'alerte, même si des appartements sont F ou G ;
   - sinon, quand au moins un appartement diagnostiqué est F ou G : « 2 appartements sur 6 diagnostiqués sont classés passoire énergétique (étiquette F ou G). » (« 1 appartement sur 6 diagnostiqués est classé… ») ;
   - sans DPE de l'immeuble ni appartement diagnostiqué, pas d'alerte énergie ;
3. un potentiel radon de catégorie 3 dans la commune : « Potentiel radon élevé dans la commune (catégorie 3) : une mesure du radon dans le logement est conseillée. » ;
4. une zone de sismicité 4 ou 5 : « Sismicité moyenne dans la commune (zone 4) : des règles de construction parasismique s'appliquent. », « forte » pour la zone 5.

Chaque alerte renvoie à son bloc (« Voir les risques », « Voir l'énergie »). Sans alerte, rien ne s'affiche. Les alertes de risques apparaissent dès que les risques de l'adresse sont lus.

### Tuiles

| Tuile                    | Ce qu'elle montre                                     | Sans donnée                                        |
| ------------------------ | ----------------------------------------------------- | -------------------------------------------------- |
| Étiquette énergie        | la lettre en grand, avec la date du DPE               | « Aucun DPE publié », « Étiquette non renseignée » |
| Étiquette climat         | la lettre                                             | « Aucun DPE publié », « Étiquette non renseignée » |
| Logement                 | la surface, puis le type (« Maison »)                 | « Surface non renseignée »                         |
| Construction             | l'année (la même que la ligne de résumé), les niveaux | « Année inconnue »                                 |
| Transport le plus proche | la distance, le mode et le nom de l'arrêt             | « Aucun arrêt Tisséo à moins de 5 km »             |

Une tuile sans donnée n'affiche pas son détail (date du DPE, type, niveaux). Tant que les transports sont lus, la dernière tuile affiche « Chargement… » ; s'ils ne peuvent pas l'être, « Indisponible pour le moment ».

Pour un immeuble, trois tuiles changent :

- **Logements** remplace « Logement » : la fourchette des surfaces des appartements diagnostiqués (« 62 à 223 m² », ou « 105 m² » quand elles sont égales), avec le nombre d'appartements dont la surface est connue (« 6 appartements diagnostiqués », « 1 appartement diagnostiqué »). Sans surface : « Surface non renseignée ».
- **Étiquette énergie** et **Étiquette climat** :
  - avec un DPE de l'immeuble, ses lettres ; la tuile énergie porte « DPE de l'immeuble du 08/01/2026 » (« DPE de l'immeuble, non daté » sans date). Il passe avant les appartements, même diagnostiqués après lui ;
  - quand le DPE de l'immeuble n'a pas l'une de ses étiquettes, la tuile de cette étiquette montre la répartition des appartements, avec « DPE de l'immeuble sans étiquette » ;
  - sans DPE de l'immeuble, la répartition des lettres des appartements diagnostiqués, de la meilleure à la pire, seules les lettres présentes, chacune dans sa couleur officielle, le jaune du D adouci, avec son nombre (« 2 C · 3 D · 1 E ») ; les pastilles passent à la ligne quand la tuile est étroite. La tuile énergie porte « 6 appartements diagnostiqués », suivi de « · 1 sans étiquette » quand des appartements n'ont pas d'étiquette énergie. Un lecteur d'écran entend « Étiquettes énergie des appartements diagnostiqués : 2 C, 3 D, 1 E » ;
  - sans aucun appartement étiqueté : « Étiquette non renseignée » ;
  - sans DPE de l'immeuble ni appartement diagnostiqué, les tuiles sont celles d'une autre adresse : le DPE affiché, sinon « Aucun DPE publié ».

## Mise en page

- L'en-tête, les alertes et les tuiles restent en haut de la fiche et défilent avec la page. En dessous, les blocs sont rangés dans des onglets, « Rubriques de la fiche » : un seul bloc est visible à la fois, celui de l'onglet choisi.
- Les onglets forment une seule rangée horizontale, sur téléphone comme sur desktop, dans l'ordre des blocs. L'onglet choisi est une pilule pleine, couleur encre, au texte blanc. Quand la rangée ne tient pas dans la largeur, elle défile horizontalement et amène l'onglet choisi dans la vue.
- La rangée a un fond blanc et un filet dessous sur toute la largeur de la fenêtre, et reste collée en haut de l'écran pendant la lecture.
- Le bloc de l'onglet choisi prend toute la largeur de la fenêtre : un contenu peut aller d'un bord à l'autre. L'en-tête, les alertes, les tuiles et les blocs actuels, chacun dans son cadre, s'alignent sur une colonne de 1 200 px au plus, marges comprises, centrée dans la fenêtre.
- Un bloc peut aussi aller d'un bord à l'autre, sans cadre : son titre n'est alors lu que par les lecteurs d'écran, et sa source reste alignée sur la colonne. Aucun bloc ne s'en sert encore.
- La fiche n'a pas de petite carte : « Voir sur la carte », dans l'en-tête, ouvre la carte sur l'adresse.
- Chaque onglet a son lien partageable : l'adresse de la page se termine par l'ancre de l'onglet (« #energie », « #batiment », « #renovation », « #copropriete », « #services », « #risques », « #quartier », « #references »). La fiche s'ouvre sur l'onglet que nomme l'ancre, et sur Énergie sans ancre ou avec une ancre qu'elle ne connaît pas. Elle s'ouvre toujours en haut, sur l'en-tête. Une ancre modifiée à la main dans la barre d'adresse change l'onglet de la même façon.
- Choisir un onglet met son ancre dans l'adresse de la page sans ajouter d'étape à l'historique : le bouton retour quitte la fiche. « Copier le lien » copie donc le lien de l'onglet choisi. Tant qu'aucun onglet n'a été choisi, l'adresse de la page reste celle par laquelle on est arrivé.
- Quand on change d'onglet alors que la rangée des onglets est collée en haut de l'écran, le haut du nouveau bloc vient contre elle ; les blocs gardent leur marge au-dessus de leur cadre. Sinon la page ne bouge pas.
- Les liens « Voir les risques » et « Voir l'énergie » des alertes ouvrent leur onglet, comme un clic dessus, ramènent les onglets à l'écran et placent le clavier sur l'onglet ouvert.
- Au clavier, les flèches gauche et droite passent à l'onglet voisin et l'ouvrent, en boucle d'un bout à l'autre ; haut et bas laissent la page défiler. Début et Fin vont au premier et au dernier ; Tab passe de l'onglet au bloc ouvert.
- Tous les blocs se chargent dès l'ouverture de la fiche, même cachés : les alertes de risques et la tuile du transport s'affichent quel que soit l'onglet, et revenir sur un onglet ne recharge rien.

## Blocs, dans l'ordre

Énergie, Bâtiment, Rénovation, Copropriété, Services, Risques, Quartier, Références : l'ordre des onglets. Sans quartier connu, le bloc Quartier et son onglet n'apparaissent pas.

Dans chaque bloc, chaque information est une carte, sauf le haut de l'onglet Énergie, en lignes, et l'onglet Copropriété, en dessin légendé : une icône, son libellé, la valeur en grand et, au besoin, une ligne de détail. Les cartes sont regroupées sous des titres de catégorie. Chaque bloc a sa couleur : énergie et rénovation en vert, bâtiment et copropriété en sarcelle, transports en bleu, éducation en violet, santé en rose, commerces en ambre, accès à internet en gris neutre. La couleur ne porte jamais seule une information : l'icône, le titre et le texte la doublent. Sur téléphone, les cartes passent sur une colonne, l'icône à gauche.

Chaque bloc se termine par sa source, repliée sur une ligne avec sa date (« Source : Géorisques · 20/11/2026 ») ; un clic la déplie en entier (« Géorisques (BRGM, ministère de la Transition écologique), données récupérées le 20/11/2026 »).

### Énergie

Le haut de l'onglet est fait de trois colonnes, l'une sous l'autre sur un écran étroit : « Étiquette énergie », « Étiquette climat », puis « Le diagnostic » et ce que le logement consomme, l'un sous l'autre. Les informations y sont en lignes : un libellé à gauche, la valeur en gras à droite, une précision en petit dessous au besoin. Une valeur absente est « Non renseigné » ou « Non renseignée ».

- **Le DPE décrit.** Pour une adresse qui n'est pas un immeuble, le DPE affiché ; pour un immeuble, le dernier DPE d'appartement, sinon le DPE de l'immeuble, sinon le DPE affiché. Une information absente de ce DPE n'est jamais prise dans un autre DPE.
- **Les échelles.** Deux échelles de A à G : « Étiquette énergie » et « Étiquette climat ». Chaque barre est plus longue que la précédente, aux couleurs officielles, le jaune du D adouci ; l'étiquette climat suit l'échelle officielle des gaz à effet de serre. La barre du DPE est pleine, plus haute, encadrée et marquée ; les autres sont estompées. La marque dit « cette maison » pour le DPE d'une maison, « cet immeuble » pour le DPE d'un immeuble, « ce logement » sinon. Sous chaque échelle, son aide : « Logement économe en haut, énergivore en bas. », « Peu d'émissions en haut, beaucoup en bas. ». Un lecteur d'écran entend « Étiquette énergie : D, sur une échelle de A à G ». Les échelles sont les mêmes à toutes les largeurs d'écran.
- Une étiquette absente du DPE garde son échelle, sans barre mise en avant, avec « Étiquette non renseignée ».
- Sous les colonnes, en petit : « Le DPE estime la consommation d'énergie d'un logement (étiquette énergie) et ses émissions de gaz à effet de serre (étiquette climat), de A, la meilleure, à G. »
- **Le diagnostic**, en lignes :
  - **Date** : « DPE du 12/03/2024 », « DPE de logement neuf du 06/12/2023 » ou « DPE non daté ». Quand le DPE vient du bâtiment et non de l'adresse, la précision l'écrit : « DPE du bâtiment : aucun DPE n'est publié pour cette adresse, celui-ci a été établi pour une autre adresse du même bâtiment. » ;
  - **Type de logement** diagnostiqué (maison, appartement, immeuble) ;
  - **Surface habitable**, arrondie au m² ;
  - **Année de construction, selon le DPE**. Elle peut différer de celle du bloc Bâtiment : chacune nomme sa source ;
  - **Autres DPE à cette adresse**, leur nombre, quand l'adresse en a d'autres.
- **Ce que la maison consomme** (« Ce que cet appartement consomme » pour le dernier DPE d'appartement, « Ce que l'immeuble consomme » pour le DPE de l'immeuble ou le DPE d'un immeuble, « Ce que le logement consomme » sinon), en lignes :
  - **Consommation estimée** : « 187 kWh/m²/an » ;
  - **Coût annuel estimé** : « Environ 1 520 € par an » ; pour le DPE de l'immeuble, ou un DPE affiché de type immeuble : « Non estimé pour un immeuble entier » ;
  - **Confort d'été** : « Insuffisant », « Moyen » ou « Bon », avec en précision « Selon l'isolation, l'inertie et les protections solaires » ;
  - **Climatisation** : « Oui » ou « Non » ;
  - **Isolation de l'ensemble** : « Insuffisante », « Moyenne », « Bonne » ou « Très bonne » ;
  - dessous, en petit : « Consommation en énergie primaire et coût pour un usage standard : chauffage, eau chaude, climatisation, éclairage et ventilation. » ; pour le DPE de l'immeuble, ou un DPE affiché de type immeuble, la phrase ne parle que de la consommation : « Consommation en énergie primaire pour un usage standard : … ».
- Pour un immeuble qui a un DPE de l'immeuble ou des appartements diagnostiqués :
  - au-dessus des colonnes, une note dit d'où viennent les informations : « **Isolation, chauffage et consommation viennent du dernier DPE d'appartement**, du 17/02/2023. Les autres logements peuvent être différents. » ou « **Isolation, chauffage et consommation viennent du DPE de l'immeuble**, du 08/01/2026. » ; sans date, « …, non daté. ». Pas de note quand c'est le DPE affiché ;
  - chaque barre des deux échelles porte à sa droite le nombre d'appartements diagnostiqués de cette lettre (« 3 appartements », « 1 appartement ») ; une barre sans appartement n'a pas de nombre. Un lecteur d'écran entend « Étiquette énergie D : 3 appartements diagnostiqués » ;
  - avec un DPE de l'immeuble, la barre de sa lettre est mise en avant et marquée « cet immeuble » ; sans lui, aucune barre n'est mise en avant et seules les barres sans appartement sont estompées ;
  - « Le diagnostic » commence par **Tout l'immeuble**, « DPE de l'immeuble du 08/01/2026 » (« DPE de l'immeuble, non daté »), quand il existe, et **Appartements diagnostiqués**, « 6 appartements, de 62 à 223 m² » (« 1 appartement, 105 m² », « 6 appartements, surface non renseignée »), quand il y en a ;
  - puis, quand un appartement a son propre DPE : **Dernier DPE d'appartement** (sa date, comme **Date** ci-dessus), **Surface de cet appartement** et **Année de construction, selon le DPE**, sans le type de logement ni le nombre d'autres DPE.
- Un immeuble sans DPE de l'immeuble ni appartement diagnostiqué garde le bloc d'une autre adresse : celui du DPE affiché, sinon « Aucun DPE publié ».
- Sous les colonnes, deux groupes de cartes décrivent le même DPE :
  - **Isolation** : **Murs**, **Toit**, **Plancher bas** et **Fenêtres**, chacun « Insuffisante », « Moyenne », « Bonne » ou « Très bonne » ;
  - **Chauffage et ventilation** : **Chauffage**, son énergie, « Électricité », « Gaz », « Réseau de chaleur », « Bois », « Fioul », « Gaz en citerne ou en bouteille » ou « Autre énergie », avec « Chauffage individuel », « Chauffage collectif » ou « Chauffage individuel et collectif » quand le DPE le dit, même sans l'énergie (le DPE d'une maison ne le dit jamais) ; **Eau chaude**, son énergie, avec les mêmes mots ; **Ventilation**, « VMC simple flux », « VMC double flux », « Ventilation hybride », « Ventilation naturelle par conduit », « Entrées d'air hautes et basses », « Ouverture des fenêtres » ou « Autre ventilation ».
- Un DPE de logement neuf ne renseigne jamais l'eau chaude, et souvent ni la ventilation ni le confort d'été : ces cartes et ces lignes disent alors « Non renseigné » ou « Non renseignée ».
- Sans DPE : « Aucun DPE publié », sans échelle, ligne ni carte du DPE, puis le groupe « Électricité réellement consommée ».
- Le bloc se termine par le groupe « Électricité réellement consommée », pour toute adresse, même sans DPE. Ce n'est plus un groupe de cartes : il dit combien d'électricité consomme réellement un logement de l'immeuble, d'après les compteurs, et, dans un immeuble tout électrique, le compare à ce qu'estimaient les DPE des appartements. Sur grand écran, le texte est à gauche et les années à droite ; sous 960 px, tout s'empile : titre, chiffre, estimation, phrase, tableau :
  - quand ces chiffres portent sur un groupe de bâtiments accolés, un encadré placé sous le titre du groupe, avant le chiffre, le dit : « Ces informations portent sur un ensemble de 3 bâtiments accolés. » ;
  - le chiffre le plus récent, en grand : « 1 650 kWh », puis « par logement en 2024, en moyenne sur 26 compteurs. » (« sur 1 compteur »). C'est l'année la plus récente publiée, même ancienne ;
  - dans un immeuble tout électrique seulement, une seconde ligne compare à l'estimation : « Estimation des DPE : 2 400 kWh », « Moyenne de 5 DPE d'appartement, chauffage et eau chaude électriques » ;
  - puis une phrase : avec l'estimation, « Un écart est normal : le compteur mesure aussi les appareils, que le DPE ne compte pas, et dépend des habitudes des occupants. » ; sans elle, « Ce chiffre compte l'électricité des compteurs des logements, appareils compris, mais ni le gaz ni un chauffage collectif. Il ne se compare pas à la consommation estimée par un DPE. » ;
  - quand plusieurs années sont publiées, une barre horizontale par année, de la plus récente à la plus ancienne, avec l'année, la consommation par logement (« 1 650 kWh ») et le nombre de compteurs (« 26 ») ; la longueur de la barre est proportionnelle à la consommation, la plus récente est foncée et les autres grises ; une année non publiée n'a pas de ligne. Un lecteur d'écran entend un tableau « Par année », sans les barres. Avec une seule année, pas de barres ;
  - la consommation n'est publiée que pour un immeuble d'habitat collectif d'au moins 10 logements. Sans bâtiment rattaché, sans données de la BDNB ou sans consommation publiée, un seul message, sur une ligne sous le titre, remplace l'encadré, le chiffre, la phrase et les barres (voir « Messages »).
- Sources : « DPE – ADEME, BDNB (CSTB) », dépliées en deux lignes, chacune avec sa date : « DPE – ADEME » et « BDNB (CSTB), à partir des données locales de l'énergie (SDES) ».

### Bâtiment

La façade montre une maison ou un immeuble à toit plat, comme dans l'en-tête. Une plaque porte l'année de construction des fichiers fonciers quand elle est connue. La façade illustre les informations disponibles sans reproduire la forme du bâtiment.

La première légende est choisie à l'ouverture. Choisir une légende affiche son explication dans la bande sous le dessin. Sur téléphone, les pastilles numérotées renvoient à une liste sous le dessin et l'explication apparaît dans la ligne choisie.

1. **Toit** indique les matériaux du toit selon les fichiers fonciers, par exemple « Tuiles ».
2. **Murs** indique ceux des murs, par exemple « Aggloméré (parpaings) et béton ». Pour le toit comme pour les murs, « Autre matériau » signifie que les fichiers fonciers ne précisent pas lequel.
3. **Niveaux** distingue le plain-pied du rez-de-chaussée avec un ou plusieurs étages. Au-delà de 3 niveaux pour une maison ou de 10 pour un immeuble, la légende donne le nombre réel et précise combien le dessin en montre.
4. **Hauteur** donne la hauteur du bâtiment de l'adresse arrondie au mètre, par exemple « Environ 6 m ». En dessous de 1,5 m par niveau, la hauteur est non renseignée, le nombre de niveaux reste affiché.
5. **Logements** indique « 1 logement », « 12 logements » ou « Aucun recensé ». L'explication précise « Dont 10 logements sociaux » si leur nombre tient dans le total, « 10 logements sociaux recensés » sinon. Si le total manque, elle le signale avant de donner le nombre de logements sociaux.
6. **Autorisations d'urbanisme** donne le nombre depuis 2013, la nature et la date de la plus récente si elle est datée, et renvoie au détail plus bas. Sinon, la légende précise « Aucune repérée depuis 2013 » ou « Parcelle inconnue » quand la recherche est impossible.

Les façades voisines pâles apparaissent uniquement pour un groupe. Sous le dessin et ses légendes, une phrase précise alors « Ces informations portent sur un ensemble de 3 bâtiments accolés. La hauteur est celle du bâtiment de l'adresse. »

Trois colonnes suivent, l'une sous l'autre sur téléphone.

- **Construction** donne l'usage (« Habitat individuel », « Habitat collectif », « Bureaux, commerces ou services », « Activité industrielle » ou « Dépendance (garage, abri…) ») et l'année selon les fichiers fonciers.
- **Logements sociaux** présente deux lignes :
  - **Nombre** : « 12 logements sociaux », « 1 200 logements sociaux ». La ligne de détail le compare au nombre de logements de la légende **Logements** : « Sur les 24 logements recensés » quand il y en a plus, « Tous les logements recensés » quand il y en a autant. Quand ce nombre manque ou est plus petit que celui des logements sociaux, pas de ligne de détail. Un groupe compte toujours au moins 2 logements sociaux.
  - **Accessibilité** : « Au moins un logement accessible », « Aucun logement accessible signalé » ou « Non renseignée », avec « Aux personnes à mobilité réduite ».
  - Sous ces lignes, en petit : « Logements du parc locatif des bailleurs sociaux, selon leur déclaration au 1er janvier 2025. »
- Sans immeuble ni groupe de logements sociaux recensé, un message remplace ces lignes et leur précision sous le titre « Logements sociaux » (voir « Messages ») : la fiche ne dit jamais qu'un bâtiment n'a pas de logement social, car un logement social isolé n'est pas signalé.
- Les logements sociaux ne donnent ni alerte ni tuile dans le résumé.
- **Identifiant** donne la référence du bâtiment dans le Référentiel national des bâtiments.

Les autorisations d'urbanisme occupent toute la largeur après les colonnes. La source vient toujours en dernier.

- Le groupe « Autorisations d'urbanisme » : les permis et déclarations accordés sur la parcelle de l'adresse depuis 2013, ce qui a été autorisé, quand, et où en sont les travaux déclarés. Une carte par autorisation, la plus récente d'abord, les autorisations sans date à la fin. Chaque carte donne, dans cet ordre, en omettant une ligne sans contenu :
  - le type, avec son icône : « Permis de construire », « Déclaration préalable », « Permis de démolir » ou « Permis d'aménager » ;
  - la date, en grand : « Accordé le 09/10/2020 », « Acceptée le 02/04/2021 » pour une déclaration préalable ; sans date, « Accordé, date non renseignée » ou « Acceptée, date non renseignée » ;
  - le projet, ses éléments reliés par « · » : la nature (« Nouvelle construction », « Extension », « Transformation », « Transformation avec extension », « Transformation avec réduction de surface », « Réduction de surface », « Travaux sur l'existant »), les logements créés (« 1 logement créé », « 12 logements créés »), la surface d'habitation créée (« 169 m² d'habitation créés », « 1 m² d'habitation créé ») et la surface de locaux non résidentiels créée (« 460 m² de locaux non résidentiels créés »). Une réduction de surface peut aussi créer de la surface : les deux s'affichent ensemble ;
  - l'avancement : « Travaux déclarés terminés », « Travaux déclarés commencés » ou « Pas de travaux déclarés ». Pour un permis de démolir ou une déclaration préalable, dont l'ouverture du chantier n'a en général pas à être déclarée, « Pas de travaux déclarés » ne s'affiche pas ; sans avancement connu, pas de ligne ;
  - le numéro officiel : « N° PC 031 044 20 C0039 », découpé en groupes qui peuvent passer à la ligne sur une carte étroite ; un numéro d'une autre forme s'affiche tel quel ;
  - quand l'autorisation n'est reliée à la parcelle que par son adresse : « Rattaché par l'adresse, à vérifier » (« Rattachée » pour une déclaration préalable).
- Le demandeur d'une autorisation n'est jamais nommé.
- Au-delà de 5 autorisations, seules les 5 premières s'affichent, suivies d'un bouton « Afficher les 10 autres » (« Afficher l'autre » quand il n'en reste qu'une). Un clic affiche toute la liste, retire le bouton et place le clavier sur la première carte ajoutée.
- Sous les cartes et le bouton, en texte atténué, deux phrases :
  - « Une autorisation porte sur la parcelle, pas forcément sur ce bâtiment. L'avancement vient des déclarations du demandeur : un projet autorisé a pu être construit ou abandonné. » ;
  - « Les extensions de maison sans nouveau logement, les piscines et les ravalements ne sont en principe pas recensés ici. Une autorisation que la source ne relie pas à une parcelle précise n'apparaît pas. Le dossier d'une autorisation se consulte en mairie. »
- Sans autorisation repérée, un message remplace les cartes et les phrases sous le titre « Autorisations d'urbanisme » (voir « Messages ») ; sans parcelle connue, un autre message dit que les autorisations ne peuvent pas être recherchées. La fiche ne dit jamais qu'aucune autorisation n'a été accordée.
- Les autorisations d'urbanisme ne donnent ni alerte ni tuile dans le résumé.
- Sans bâtiment rattaché ou sans données de la BDNB, le message du bloc remplace les cartes du bâtiment et le groupe « Logements sociaux », titre compris ; le groupe « Autorisations d'urbanisme » suit quand même, puisqu'il vient de la parcelle.
- Sources : « RNB, BDNB (CSTB) », en entier « Référentiel national des bâtiments ; BDNB (CSTB), à partir des fichiers fonciers (DGFiP), de la BD TOPO (IGN), du répertoire des logements locatifs des bailleurs sociaux (SDES) et des autorisations d'urbanisme Sitadel (SDES) ».

### Rénovation

- Le bloc dit si le bâtiment se prête au solaire thermique et à la géothermie, sous quel régime la géothermie se déclare, si un réseau de chaleur passe près de lui, et s'il est protégé au titre du patrimoine, pour savoir quoi creuser et quelles autorisations vérifier avant une rénovation ou un changement de chauffage.
- Quand ces informations décrivent un groupe de bâtiments accolés, un encadré en tête de bloc le dit, une seule fois, comme dans le bloc Bâtiment mais sans l'identifiant RNB : « Ces informations portent sur un ensemble de 3 bâtiments accolés. » Il n'apparaît que si au moins un des trois groupes du bloc montre des cartes.
- Puis trois cartes, sous « Énergies renouvelables » :
  - **Solaire thermique** : « Favorable », « Peu favorable » ou « Non renseigné », avec « Capteurs en toiture pour l'eau chaude ».
  - **Géothermie sur sondes** : « Favorable », « Peu favorable » ou « Non renseigné », avec le régime de la géothermie de minime importance : « Déclaration simple (géothermie de minime importance) », « Déclaration avec l'avis d'un expert agréé » ou « Hors régime simplifié : autorisation nécessaire ». Sans régime connu, pas de ligne de détail.
  - **Géothermie sur nappe** : « Favorable », « Peu favorable », « Potentiel non connu » ou « Non renseigné », avec le même régime, puis, quand elle est peu favorable, la raison sur une seconde ligne : « Nappe au potentiel faible », ou « Pas la place pour deux puits sur la parcelle » quand la nappe est bonne mais la parcelle trop petite. Sans régime connu, la raison s'affiche seule.
- Sous les cartes : « Une première indication, calculée pour chaque bâtiment à partir de données nationales : elle ne remplace pas l'étude d'un professionnel. »
- Sans indication sur les énergies renouvelables, un message remplace les cartes et la phrase sous le titre « Énergies renouvelables » (voir « Messages ») ; les groupes « Réseau de chaleur » et « Patrimoine » suivent quand même.
- Puis le groupe « Réseau de chaleur », une ou deux cartes dans cet ordre :
  - **Réseau le plus proche**, intitulée **Raccordement** quand le bâtiment est déjà raccordé : la distance au réseau, « Déjà raccordé », « À moins de 100 m », « De 100 à 200 m », « De 200 à 400 m », « À plus de 400 m » ou « Distance non connue ». La ligne de détail donne l'état du réseau : « Réseau existant » ou « Réseau en construction ou en projet ». Sans état connu, ou pour un bâtiment raccordé, pas de ligne de détail.
  - **Périmètre prioritaire**, quand le bâtiment est dans la zone de développement prioritaire d'un réseau : « Bâtiment concerné », « Zone de développement prioritaire du réseau ».
- Sous ces cartes, en texte atténué, pour un bâtiment qui n'est pas déjà raccordé :
  - dans un périmètre prioritaire : « Dans ce périmètre, se raccorder peut être obligatoire au remplacement d'un chauffage collectif : vérifiez en mairie avant de commencer. » ;
  - puis, toujours : « Estimation à partir des réseaux et des projets connus : un bâtiment déjà raccordé peut ne pas être repéré ici. »
- Sans réseau de chaleur repéré près du bâtiment, un message remplace les cartes sous le titre « Réseau de chaleur » (voir « Messages »), suivi de la phrase « Estimation à partir des réseaux et des projets connus… ». La fiche ne dit jamais qu'aucun réseau n'existe.
- Le réseau de chaleur ne donne ni alerte ni tuile dans le résumé. L'onglet Énergie peut indiquer un chauffage par réseau de chaleur alors que ce groupe ne dit pas le bâtiment raccordé : chaque onglet garde sa source.
- Puis le groupe « Patrimoine », une ou deux cartes dans cet ordre :
  - **Monuments historiques**, quand le bâtiment est repéré comme monument historique ou aux abords d'un monument : « Repéré comme monument historique » ou « Aux abords d'un monument historique ». La ligne de détail donne le nom du monument tel que la source l'écrit, sa première lettre en capitale (« Château de Thégra », « Eglise saint-roch »), suivi, aux abords, de sa distance quand elle est connue : « Château de Thégra, à 90 m », « à 1,5 km », « à moins de 10 m » sous 10 m. La distance s'arrondit comme celle des services à proximité. Sans nom connu, pas de ligne de détail.
  - **Plan local d'urbanisme**, quand le PLU repère le bâtiment comme patrimoine bâti : « Patrimoine bâti repéré », « Bâtiment situé dans un périmètre patrimonial du PLU ».
- Sous ces cartes, une phrase par cas, dans le même ordre :
  - monument historique : « Les travaux sur un monument historique demandent en général l'accord de l'État, hors entretien courant : contactez la direction régionale des affaires culturelles (DRAC) avant de commencer. » ;
  - abords d'un monument : « Aux abords d'un monument, les travaux peuvent demander une autorisation, avec l'accord de l'architecte des Bâtiments de France : vérifiez en mairie avant de commencer. » ;
  - patrimoine du PLU : « Ce périmètre du PLU peut être propre à la commune ou reprendre un site patrimonial remarquable : les règles à respecter se vérifient en mairie. »
- Sans aucune protection repérée, un message remplace les cartes et les phrases sous le titre « Patrimoine » (voir « Messages ») : la fiche ne dit jamais qu'un bâtiment n'est pas protégé, car la source ne repère ni les sites patrimoniaux remarquables ni les sites classés ou inscrits.
- Le patrimoine ne donne ni alerte ni tuile dans le résumé.
- Sans bâtiment rattaché ou sans données de la BDNB, un seul message remplace tout le bloc, titres des groupes compris (voir « Messages »).
- Source : « BDNB (CSTB) », en entier « BDNB (CSTB), à partir des études BatEnR du Cerema (cadastre solaire, données géothermiques du BRGM), de France Chaleur Urbaine, des données locales de l'énergie (SDES), de la base Mérimée (ministère de la Culture) et du Géoportail de l'urbanisme ».

### Copropriété

- Quand la copropriété est immatriculée, un immeuble ouvert représente ses lots, même à une adresse de maison. Chaque case représente un lot d'habitation, chaque place en sous-sol un lot de stationnement. La copropriété peut couvrir plusieurs bâtiments. La disposition des cases, les étages et l'emplacement des places sont illustratifs.
- Quatre légendes permettent de lire le détail dans la bande sous le dessin ou, sur téléphone, dans une liste numérotée. La première est choisie à l'ouverture. Les deux premières donnent les nombres de lots d'habitation et de stationnement. Au-delà de 80 lots d'une sorte, le nombre reste entier dans la légende et l'explication précise « Le dessin en montre 80. »
- Les deux légendes de la façade donnent le type de syndic (« Professionnel » ou « Bénévole ») et son mandat (« En cours », « Pas de mandat en cours », « Expiré, sans successeur déclaré » ou « Expiré, avec successeur déclaré »). Le nom du syndic n'est jamais affiché.
- Sous le dessin, « Identité » donne le nom d'usage publié et le numéro d'immatriculation. « En chiffres » donne le total de tous les lots, autres lots compris, et la période de construction, par exemple « De 1975 à 1993 ». « Le registre » rappelle que toute copropriété qui compte des logements doit être immatriculée au registre national des copropriétés.
- Sans copropriété immatriculée, la maison ou l'immeuble fermé apparaît entre deux maisons plus pâles, près d'un panneau vide en pointillé. Une seule légende explique l'absence d'immatriculation et rappelle la même obligation, sans colonnes.
- Sans bâtiment ou sans données de la BDNB, seul le message suivi de la source apparaît. On ne peut pas savoir si une copropriété est immatriculée.
- Source : « RNIC (Anah) », en entier « Registre national d'immatriculation des copropriétés (Anah), fichier du 3e trimestre 2025 ».

### Services et risques

- Le bloc « Services » s'ouvre sur le groupe « Internet », décrit ci-dessous, puis montre les [services à proximité](services-proximite.md). Sources : « ARCEP, BPE (Insee), Éducation nationale, Tisséo », dépliées en deux lignes, chacune avec sa date : « Ma connexion internet (ARCEP), situation au 30 septembre 2026 », puis « Base permanente des équipements 2025 (Insee), Annuaire de l'éducation (ministère de l'Éducation nationale), réseau Tisséo (licence ODbL) ». La source est la même quand l'adresse est inconnue de l'ARCEP.
- Le bloc [Risques](risques-adresse.md). Source : « Géorisques ».

#### Internet

- Le groupe dit si la fibre est disponible à l'adresse, quels débits on peut y avoir et chez quels opérateurs, d'après l'ARCEP, l'autorité qui suit le déploiement de la fibre. Il vient de la fiche elle-même : il s'affiche aussi pendant le chargement des services à proximité et quand ils ne répondent pas, avant leurs messages.
- Le groupe, son titre et son message sont en gris neutre, comme les cartes du bloc Risques.
- La première carte est toujours **Fibre** :
  - fibre dans tous les immeubles de l'adresse : « Disponible », avec en détail le débit puis les opérateurs, une ligne chacun ;
  - fibre dans une partie seulement : « Disponible en partie », avec « Dans 1 bâtiment sur 2 recensés par l'ARCEP à cette adresse » (« Dans 2 bâtiments sur 3 recensés… »), puis le débit et les opérateurs. Ce nombre de bâtiments est celui de l'ARCEP, qui compte autrement que l'onglet Bâtiment ;
  - sans fibre : « Non disponible », avec « Au 30 septembre 2026 ».
- Puis **Câble** et **Cuivre (ADSL, VDSL)**, chacune seulement si elle est proposée à l'adresse, avec le débit en valeur et les opérateurs en détail. Proposée dans une partie des immeubles, la carte le dit avant les opérateurs, avec la même phrase que la fibre.
- Sans fibre, les accès sans fil proposés suivent, sous la même forme : **Radio à très haut débit**, **Radio à haut débit**, **4G fixe** et **Satellite**. Quand la fibre est disponible, même en partie, ils n'apparaissent pas.
- Un débit est le meilleur débit en réception proposé : « De 0,5 à 4 Mbit/s », « De 2 à 10 Mbit/s », « De 6 à 25 Mbit/s », « De 20 à 100 Mbit/s », « De 100 Mbit/s à 1 Gbit/s » ou « 1 Gbit/s et plus ».
- Les opérateurs sont tous listés, dans l'ordre de la source : « Proposé par Free, Orange, SFR » (« Proposée » pour la fibre, la radio et la 4G fixe). Sans opérateur connu, la ligne est omise.
- Icônes : un câble pour la fibre, le câble et le cuivre ; une antenne pour les radios et la 4G fixe ; un satellite pour le satellite.
- Sous les cartes, en gris, même sans aucun accès : « Un débit est un maximum en réception : il dépend aussi de l'offre choisie et de l'installation. Seul un opérateur peut confirmer le raccordement d'un logement. »
- Pour une adresse que l'ARCEP ne connaît pas, un message remplace les cartes et cette phrase, sous le titre du groupe (voir « Messages »).
- Le groupe ne donne ni alerte ni tuile dans le résumé.

### Quartier

- Son titre nomme le quartier IRIS de l'adresse : « Quartier : Le Château ».
- Quatre tuiles : le prix médian au m² des maisons et celui des appartements du quartier, avec leur nombre de ventes (ou « Données insuffisantes » sous 5 ventes, voir [Prix du quartier](prix-quartier.md)), puis le loyer estimé au m² d'un appartement et celui d'une maison dans la commune, « Loyer appartement (commune) » et « Loyer maison (commune) », chacun avec « Aucune estimation » quand la commune n'en a pas pour ce type de bien (voir [Loyers de la commune](loyers-commune.md)).
- Une cinquième tuile, « Îlot de chaleur », quand le quartier a été étudié : l'écart maximal de température estimé avec une zone sans effet de ville (« +6,5 °C ») et son niveau, « Écart maximal estimé, moins marqué qu'ailleurs » sous 6,5 °C, « Écart maximal estimé, dans la moyenne » de 6,5 à moins de 7,5 °C, « Écart maximal estimé, plus marqué qu'ailleurs » à partir de 7,5 °C, sans couleur ni alerte. Elle est seule sur sa ligne, de la largeur des autres tuiles. Elle n'apparaît pas pour un quartier non étudié, ni pendant le chargement, ni quand le quartier est introuvable ou que ses chiffres ne peuvent pas être lus : la [page du quartier](page-quartier.md) explique pourquoi. C'est une exception voulue à la règle qui annonce une donnée absente.
- La barre des étiquettes énergie du quartier, avec le nombre de DPE sur lequel elle repose.
- Le lien « Voir la fiche du quartier » ouvre la [page du quartier](page-quartier.md).
- Ce sont des agrégats du quartier : le bloc ne montre aucune vente individuelle.
- Tant que ses chiffres se chargent, une tuile affiche « … » ; s'ils ne peuvent pas être lus, « Indisponible pour le moment », et la barre est remplacée par « Les étiquettes énergie de ce quartier sont indisponibles pour le moment. »
- Sources : « DVF (DGFiP), ANIL, DPE – ADEME, BDNB (CSTB) », dépliées avec en dernière ligne « BDNB (CSTB), projet de recherche Sat4BDNB (2022-2024) » et sa date, que le quartier ait été étudié ou non.

### Références

- Le tableau présente trois colonnes, « Ce que c’est », « Référence » et « Registre ». Sur un écran de moins de 960 px, les informations de chaque ligne s'empilent.
- Les lignes présentent, dans l'ordre, l'identifiant BAN de l'adresse, l'identifiant RNB du bâtiment, les parcelles et le quartier IRIS. Le registre est indiqué même lorsqu'une référence manque.
- Chaque parcelle a sa propre ligne, avec sa section, son numéro et sa surface si elle est connue (« Section CB, n° 555, 3 021 m² »). Sa référence complète apparaît en petit sous ce libellé. Une référence d'un autre format apparaît telle quelle, suivie de sa surface si elle est connue.
- La ligne du quartier indique son nom, sa commune et son code (« Le Château, Balma, 310440104 »). Pour une commune non découpée, elle indique la commune et le code (« Pechbusque, 314110000 »).
- Quand le quartier est connu, une phrase sous le tableau explique ce qu'est un IRIS. Un second paragraphe précise, selon le cas, qu'il s'agit d'une zone d'activités, d'une grande zone peu habitée (parc, bois, zone portuaire…) ou d'une commune non découpée.
- Sources : « BAN, RNB, Cadastre, IRIS », dépliées en une ligne par source avec sa date (« Base Adresse Nationale », « Référentiel national des bâtiments », « Cadastre (Etalab) », « IRIS – Insee »).

La date d'une source repliée est la plus récente de ses données.

## Quel DPE est affiché

- **Le DPE de l'adresse** : le dernier DPE publié pour l'adresse qui a une étiquette énergie, sinon le dernier DPE de l'adresse. Un DPE étiqueté passe donc avant un DPE plus récent sans étiquette, comme sur la carte.
- **Sinon, le DPE du bâtiment** : sans DPE à l'adresse, le dernier DPE étiqueté de son bâtiment, celui que montre le panneau de la carte.
- **Adresse d'immeuble** : une adresse dont les DPE retenus comptent au moins un DPE d'immeuble ou d'appartement, ou une adresse sans DPE dont le bâtiment est un habitat collectif.
- **DPE de l'immeuble** : le DPE établi pour tout l'immeuble, le plus récent. Il est retrouvé aussi par les copies qu'il a données aux appartements, même posé sur une autre adresse. Quand plusieurs DPE d'immeuble du même jour ont des étiquettes différentes, ce sont plusieurs immeubles : la fiche n'en retient aucun et s'appuie sur les appartements.
- **Appartement diagnostiqué** : un appartement qui a son propre DPE (deux DPE identiques du même jour comptent pour un) ou une copie du DPE de l'immeuble ; chaque copie a sa propre étiquette, qui peut différer de celle de l'immeuble. Seules les copies de la campagne la plus récente comptent. Le « Dernier DPE d'appartement » ne retient que les DPE propres à un appartement.
- **Année de construction du bloc DPE** : la plus récente indiquée parmi les DPE retenus (ceux de l'adresse, sinon ceux du bâtiment), même si le dernier DPE n'en donne pas.
- **Logements neufs** : les DPE de logements neufs sont des DPE comme les autres. Ils peuvent être le DPE affiché, comptent dans « N autres DPE », dans l'année de construction, sur la carte et dans les statistiques des quartiers.
- **DPE neufs mal localisés** : l'ADEME situe parfois un DPE neuf sur une rue sans son numéro. Il est alors rattaché à l'adresse de cette rue qui porte le numéro saisi dans le DPE (« 17bis », « 12 B » ; « 12-14 » donne 12), à condition que cette adresse existe et que l'adresse saisie nomme bien la rue, à une faute de frappe près. Il se comporte ensuite comme tout DPE de son adresse, sans que la fiche signale comment il a été rattaché. Comme tout DPE connu seulement par son adresse, il n'apparaît pas sur la carte.

## Messages

| Situation                                                            | Ce qui s'affiche                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Aucun DPE                                                            | « Aucun DPE publié »                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Pas d'année                                                          | « Année inconnue »                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Pas de surface                                                       | « Surface non renseignée »                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Pas d'étiquette, de type, de date                                    | « Étiquette non renseignée », « Type non renseigné », « DPE non daté »                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Pas de bâtiment                                                      | « Aucun bâtiment rattaché », dans les blocs Bâtiment (les autorisations d'urbanisme suivent), Rénovation, Copropriété et Références, et sous « Électricité réellement consommée » du bloc Énergie                                                                                                                                                                                                                                                                                                                        |
| Bâtiment inconnu de la BDNB                                          | « Aucune donnée de la BDNB pour ce bâtiment », dans le bloc Bâtiment, suivi de la seule colonne « Identifiant » puis des autorisations d'urbanisme, à la place du dessin et des autres colonnes ; ce message remplace aussi tout le bloc Rénovation, le bloc Copropriété et les chiffres du groupe « Électricité réellement consommée »                                                                                                                                                                                  |
| Pas de consommation d'électricité publiée pour le bâtiment           | « Aucune consommation publiée pour ce bâtiment : elle ne l'est que pour des immeubles d'au moins 10 logements. », sous « Électricité réellement consommée »                                                                                                                                                                                                                                                                                                                                                              |
| Ligne du bloc Bâtiment manquante                                     | « Usage non renseigné », « Matériau non renseigné », « Non renseigné » pour les niveaux et les logements, « Non renseignée » pour la hauteur. Une légende sans valeur explique « Cette source ne donne pas cette information. »                                                                                                                                                                                                                                                                                          |
| Pas d'indication sur les énergies renouvelables                      | « Aucune indication sur les énergies renouvelables pour ce bâtiment. », sous « Énergies renouvelables » du bloc Rénovation, à la place de ses cartes et de sa phrase ; ce message n'existe que sur la fiche, pas dans le panneau de la carte                                                                                                                                                                                                                                                                             |
| Pas de protection repérée au titre du patrimoine                     | « Aucune protection repérée pour ce bâtiment. Cette source n'identifie ni les sites patrimoniaux remarquables ni les sites classés ou inscrits : vérifiez en mairie avant des travaux extérieurs. », sous « Patrimoine » du bloc Rénovation, à la place de ses cartes et de ses phrases ; ce message n'existe que sur la fiche, pas dans le panneau de la carte                                                                                                                                                          |
| Pas de réseau de chaleur repéré                                      | « Aucun réseau de chaleur repéré près de ce bâtiment. Les maisons sont rarement étudiées. », sous « Réseau de chaleur » du bloc Rénovation, à la place de ses cartes, suivi de la phrase d'estimation ; ce message n'existe que sur la fiche, pas dans le panneau de la carte                                                                                                                                                                                                                                            |
| Pas d'immeuble ni de groupe de logements sociaux recensé             | « Aucun immeuble ou groupe de logements sociaux recensé ici. Un logement social isolé n'est pas signalé. », sous « Logements sociaux » du bloc Bâtiment, à la place de ses lignes et de sa phrase ; ce message n'existe que sur la fiche, pas dans le panneau de la carte                                                                                                                                                                                                                                                |
| Pas d'autorisation d'urbanisme repérée                               | « Aucune autorisation d'urbanisme repérée sur cette parcelle depuis 2013. Les extensions de maison sans nouveau logement, les piscines et les ravalements ne sont en principe pas recensés ici. Une autorisation que la source ne relie pas à une parcelle précise n'apparaît pas. », avec « sur ces parcelles » quand l'adresse en a plusieurs, sous « Autorisations d'urbanisme » du bloc Bâtiment, à la place de ses cartes et de ses phrases ; ce message n'existe que sur la fiche, pas dans le panneau de la carte |
| Pas de parcelle, pour les autorisations d'urbanisme                  | « Parcelle inconnue : les autorisations d'urbanisme ne peuvent pas être recherchées. », sous « Autorisations d'urbanisme » du bloc Bâtiment ; ce message n'existe que sur la fiche, pas dans le panneau de la carte                                                                                                                                                                                                                                                                                                      |
| Adresse inconnue de l'ARCEP                                          | « L'ARCEP, l'autorité qui suit le déploiement de la fibre, ne donne pas d'information pour cette adresse. Cela ne veut pas dire que la fibre n'y est pas disponible. », sous « Internet » du bloc Services, à la place de ses cartes et de sa phrase ; ce message n'existe que sur la fiche, pas dans le panneau de la carte                                                                                                                                                                                             |
| Pas de copropriété immatriculée                                      | « Aucune immatriculée ici », puis « Aucune copropriété immatriculée n'est rattachée à ce bâtiment. » et le rappel de l'obligation d'immatriculation                                                                                                                                                                                                                                                                                                                                                                      |
| Aucun lot d'une sorte                                                | « Aucun », puis « Le registre ne compte aucun lot d'habitation. » ou « Le registre ne compte aucune place de stationnement. »                                                                                                                                                                                                                                                                                                                                                                                            |
| Nombre de lots d'habitation ou de stationnement inconnu              | « Non renseigné », puis « Le registre ne donne pas ce nombre. » Lorsque le nombre est nul ou inconnu, l'immeuble reste sans cases pour l'habitation ou sans sous-sol pour le stationnement, avec le repère sur l'herbe.                                                                                                                                                                                                                                                                                                  |
| Autre information manquante sur la copropriété                       | « Non renseigné » pour le syndic ou son mandat, « Nom non renseigné », « Nombre de lots non renseigné » pour le total, « Période de construction non renseignée »                                                                                                                                                                                                                                                                                                                                                        |
| Carte du chauffage, de l'isolation ou de la consommation sans valeur | « Non renseignée » (Isolation, Ventilation, Climatisation, Consommation) ou « Non renseigné » (Chauffage, Eau chaude, Confort d'été, Coût annuel), sur la fiche seulement, pas dans le panneau de la carte                                                                                                                                                                                                                                                                                                               |
| Une valeur absente du DPE décrit, dans l'onglet Énergie              | « Non renseigné » ou « Non renseignée », sur sa ligne ou sa carte : type, surface, année, consommation, coût, confort d'été, climatisation, isolation, chauffage, eau chaude, ventilation. Sur la fiche seulement, pas dans le panneau de la carte                                                                                                                                                                                                                                                                       |
| Pas de parcelle, pas de quartier                                     | « Parcelle inconnue », « Quartier inconnu »                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Adresse inconnue                                                     | Une page « Adresse introuvable »                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Le service ne répond pas                                             | « Informations indisponibles pour le moment », avec un retour à la carte                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

Ces formules sont les mêmes que dans le panneau de la carte, sauf pour un immeuble.

## Limites

- Pas d'estimation de prix, ni de calcul de DPE, ni de comparaison entre habitations.
- Pas de détail de chacun des DPE d'une adresse.
- Ni propriétaire, ni nom de syndic : aucune donnée n'identifie une personne.
- Pas de nombre de pièces par logement ; les surfaces sont celles des appartements diagnostiqués.
- Les DPE de l'ancienne méthode (avant juillet 2021) ne sont pas repris.
- La page n'est pas indexée et ne montre aucune vente.
