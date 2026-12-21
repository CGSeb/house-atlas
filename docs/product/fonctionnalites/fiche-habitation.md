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
- Le bandeau d'indisponibilité du service se place sous cet en-tête, avant les onglets. Pendant le chargement et en cas d'erreur, la fiche garde l'en-tête commun et le bandeau éventuel juste dessous.
- Pour une adresse d'immeuble (voir « Quel DPE est affiché »), la ligne commence par l'immeuble et ses logements : « Immeuble de 24 logements, logements de 62 à 223 m², construit en 1750, quartier Saint-Rome, Toulouse ». Le nombre de logements est celui du bloc Bâtiment, affiché seulement s'il vaut au moins 2, s'il décrit le bâtiment seul (pas un groupe de bâtiments accolés) et s'il n'est pas plus petit que le nombre d'appartements diagnostiqués ; sinon la ligne commence par « Immeuble ». Les surfaces sont celles des appartements diagnostiqués : « logements de 62 à 223 m² », « logement de 105 m² » quand elles sont toutes égales, rien sans surface. L'année s'écrit toujours au masculin (« construit en »).
- L'année de construction est celle des fichiers fonciers (bloc Bâtiment), sinon celle des DPE.
- Deux boutons : « Voir sur la carte » rouvre la carte inclinée à 50°, centrée sur l'adresse ; « Copier le lien » copie l'adresse de la fiche et annonce « Lien copié ». Si le navigateur refuse la copie, la fiche le dit et invite à copier l'adresse de la page depuis le navigateur.

## Résumé

Le premier onglet, « La maison » ou « L’immeuble », présente l’essentiel de l’adresse et porte les alertes, sous « À savoir d’abord ».

### Alertes

Une alerte s'affiche, dans le premier onglet, dans cet ordre, avec son titre et sa phrase :

1. une exposition forte aux argiles à l'adresse : « Argiles : exposition forte » et « Le sol peut bouger et fissurer la maison. » ; pour un immeuble ou un usage autre que l'habitat, « Le sol peut bouger et fissurer le bâtiment. » ;
2. une étiquette énergie F ou G : « Passoire énergétique » et « Ce logement est classé G. ». Pour un immeuble :
   - avec un DPE de l'immeuble étiqueté F ou G : « L'immeuble est classé G. » ; un DPE de l'immeuble étiqueté de A à E ne donne pas d'alerte, même si des appartements sont F ou G ;
   - sinon, quand au moins un appartement diagnostiqué est F ou G : « 2 appartements sur 3 diagnostiqués sont classés F ou G. » (« 1 appartement sur 6 diagnostiqués est classé F ou G. ») ;
   - sans DPE de l'immeuble ni appartement diagnostiqué, pas d'alerte énergie ;
3. un potentiel radon de catégorie 3 dans la commune : « Radon : potentiel élevé dans la commune » et « Une mesure dans le logement est conseillée. » ;
4. une zone de sismicité 4 ou 5 : « Sismicité moyenne dans la commune » ou « Sismicité forte dans la commune », et « Des règles de construction parasismique s'appliquent. ».

Chaque alerte est un lien qui ouvre son onglet. Sans alerte, le titre « À savoir d’abord » disparaît. Les alertes de risques apparaissent dès que les risques de l'adresse sont lus.

### La maison ou L’immeuble

Le premier onglet montre une coupe de la maison ou de l’immeuble. Le dessin est schématique. Chaque case de l’immeuble représente un logement, dans la limite de 80. Sans nombre dans l’en-tête, il y a quatre cases par niveau, ou davantage si plus d’appartements ont été diagnostiqués. Quand les niveaux sont inconnus, le dessin les répartit selon le nombre de logements, ou en prend quatre si ce nombre manque aussi.

Cinq pastilles ouvrent chacune un texte à droite du dessin, en dessous sur téléphone. La troisième est choisie à l’ouverture. Chaque texte donne sa source avec la date de récupération et un lien vers l’onglet correspondant.

- **Le toit** indique les matériaux et décrit les niveaux, rez-de-chaussée compris. **Les murs** donnent les matériaux, l’année de l’en-tête, la hauteur approximative et le nombre de bâtiments accolés. Ces deux pastilles renvoient à Bâtiment. Elles signalent l’absence de bâtiment rattaché ou de données de la BDNB.
- **Dedans** donne la surface, les étiquettes énergie et climat et la date du diagnostic. Pour un immeuble, **Les logements** donne d’abord l’étiquette énergie de l’immeuble, sinon les effectifs par lettre des appartements. Le texte précise la date du diagnostic de l’immeuble, le nombre d’appartements diagnostiqués, leurs surfaces et le nombre sans étiquette. Si les surfaces ne sont connues que pour une partie des appartements diagnostiqués, la phrase indique combien et ne décrit que ceux-là. Sans diagnostic de l’immeuble ni d’appartement, la pastille reprend le diagnostic affiché. Sans aucun diagnostic, elle indique « Aucun DPE publié ». Le lien ouvre Énergie.
- **La rue** décrit l’arrêt Tisséo le plus proche, ses modes, sa distance et jusqu’à trois lignes, puis le nombre de lignes supplémentaires. Le panneau porte la première ligne et reste vide sans arrêt. Le texte donne aussi les distances à vol d’oiseau du médecin et de la boulangerie les plus proches quand elles sont connues. Le lien ouvre Services.
- **Le sol** précise l’exposition aux argiles et explique leurs mouvements en zone cartographiée. Des fissures apparaissent sur le dessin pour une exposition moyenne ou forte. Le lien ouvre Risques.

La rue et Le sol indiquent « Chargement… » pendant la lecture et « Indisponible pour le moment » en cas de panne.

En bas du texte, une phrase donne le prix médian au m² des maisons ou des appartements dans le quartier, ou dans la commune non découpée, avec le nombre de ventes et la période de DVF. Elle reste absente sous cinq ventes, sans quartier, pendant le chargement ou en cas de panne.

## Mise en page

- L'en-tête reste en haut de la fiche et défile avec la page. En dessous, les blocs sont rangés dans des onglets, « Rubriques de la fiche » : un seul bloc est visible à la fois, celui de l'onglet choisi.
- Les onglets forment une seule rangée horizontale, sur téléphone comme sur desktop, dans l'ordre des blocs. L'onglet choisi est une pilule pleine, couleur encre, au texte blanc. Quand la rangée ne tient pas dans la largeur, elle défile horizontalement et amène l'onglet choisi dans la vue.
- La rangée a un fond blanc et un filet dessous sur toute la largeur de la fenêtre, et reste collée en haut de l'écran pendant la lecture.
- Le bloc de l'onglet choisi prend toute la largeur de la fenêtre : un contenu peut aller d'un bord à l'autre. L'en-tête et les blocs encadrés, chacun dans son cadre, s'alignent sur une colonne de 1 200 px au plus, marges comprises, centrée dans la fenêtre.
- Un bloc peut aussi aller d'un bord à l'autre, sans cadre : son titre n'est alors lu que par les lecteurs d'écran, et sa source reste alignée sur la colonne.
- La fiche n'a pas de petite carte : « Voir sur la carte », dans l'en-tête, ouvre la carte sur l'adresse.
- Chaque onglet a son lien partageable : l'adresse de la page se termine par l'ancre de l'onglet (« #maison », « #energie », « #batiment », « #renovation », « #copropriete », « #services », « #risques », « #quartier », « #references »). La fiche s'ouvre sur l'onglet que nomme l'ancre, et sur le premier onglet sans ancre ou avec une ancre qu'elle ne connaît pas. Elle s'ouvre toujours en haut, sur l'en-tête. Une ancre modifiée à la main dans la barre d'adresse change l'onglet de la même façon.
- Choisir un onglet met son ancre dans l'adresse de la page sans ajouter d'étape à l'historique : le bouton retour quitte la fiche. « Copier le lien » copie donc le lien de l'onglet choisi. Tant qu'aucun onglet n'a été choisi, l'adresse de la page reste celle par laquelle on est arrivé.
- Quand on change d'onglet alors que la rangée des onglets est collée en haut de l'écran, le haut du nouveau bloc vient contre elle ; les blocs gardent leur marge au-dessus de leur cadre. Sinon la page ne bouge pas.
- Chaque alerte du premier onglet ouvre son onglet d'un clic, comme un clic sur l'onglet, ramène les onglets à l'écran et place le clavier sur l'onglet ouvert.
- Au clavier, les flèches gauche et droite passent à l'onglet voisin et l'ouvrent, en boucle d'un bout à l'autre ; haut et bas laissent la page défiler. Début et Fin vont au premier et au dernier ; Tab passe de l'onglet au bloc ouvert.
- Tous les blocs se chargent dès l'ouverture de la fiche, même cachés : les informations de transport s'affichent quel que soit l'onglet, et revenir sur un onglet ne recharge rien.

## Blocs, dans l'ordre

La maison ou L’immeuble, Énergie, Bâtiment, Rénovation, Copropriété, Services, Risques, Quartier, Références : l'ordre des onglets. Sans quartier connu, le bloc Quartier et son onglet n'apparaissent pas.

Dans chaque bloc, chaque information est une carte, sauf le premier onglet en coupe et les onglets Énergie, Rénovation, Copropriété et Services, en dessins légendés et en colonnes : une icône, son libellé, la valeur en grand et, au besoin, une ligne de détail. Les cartes sont regroupées sous des titres de catégorie. Chaque bloc a sa couleur quand il montre des cartes : énergie en vert, bâtiment et copropriété en sarcelle. L'onglet Services colore ses rues par groupe : transports en bleu, éducation en violet, santé en rose, commerces en ambre. La couleur ne porte jamais seule une information : l'icône, le titre et le texte la doublent. Sur téléphone, les cartes passent sur une colonne, l'icône à gauche.

Chaque bloc se termine par sa source, repliée sur une ligne avec sa date (« Source : Géorisques · 20/11/2026 ») ; un clic la déplie en entier (« Géorisques (BRGM, ministère de la Transition écologique), données récupérées le 20/11/2026 »).

### Énergie

Quand un DPE est publié, la maison ou l'immeuble apparaît en coupe. La première légende est choisie à l'ouverture. Sur grand écran, son explication se lit dans la bande sous le dessin. Sur téléphone, on touche une pastille ou la ligne du même numéro pour lire l'explication.

- **Logements diagnostiqués** ouvre la liste dans un immeuble avec des appartements diagnostiqués. Les lettres sont comptées de A à G (« 1 D, 2 F »), avec le nombre d'appartements sans étiquette. Si aucune lettre n'est connue, on lit « Étiquette non renseignée ». Le nombre de logements de l'immeuble n'est indiqué que s'il figure dans l'en-tête. Les cases illustrent la répartition des appartements, leur emplacement réel est inconnu. À défaut de total, le dessin prévoit quatre cases par niveau et au moins autant de cases que d'appartements diagnostiqués. Il reprend les niveaux connus ou les estime selon les cases, avec quatre niveaux si les deux nombres manquent. Au-delà de 80 logements, le dessin en montre 80, dans les mêmes proportions, avec chaque lettre présente.
- **Toit**, **Murs**, **Fenêtres** et **Plancher bas** indiquent une isolation insuffisante, moyenne, bonne, très bonne ou non renseignée. Les couches jaunes montrent l'isolation du toit, des murs et du plancher.
- **Ventilation** indique comment l'air se renouvelle, par exemple « VMC simple flux » ou « Ventilation naturelle par conduit ».
- **Chauffage et eau chaude** indique l'énergie du chauffage et, s'il est connu, son mode individuel, collectif ou mixte. L'explication précise si l'eau chaude utilise la même énergie, une autre ou une énergie inconnue. Les équipements dessinés sont des illustrations. Quand une information manque, la légende le dit.

Sous le dessin et la note éventuelle viennent trois colonnes, l'une sous l'autre sur un écran étroit : « Étiquette énergie », « Étiquette climat », puis « Le diagnostic » et ce que le logement consomme, l'un sous l'autre. Les informations y sont en lignes : un libellé à gauche, la valeur en gras à droite, une précision en petit dessous au besoin. Une valeur absente est « Non renseigné » ou « Non renseignée ».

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
- Sans DPE, « Aucun DPE publié » remplace le dessin et les colonnes.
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
- Les logements sociaux ne donnent pas d’alerte dans le résumé.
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
- Les autorisations d'urbanisme ne donnent pas d’alerte dans le résumé.
- Sans bâtiment rattaché ou sans données de la BDNB, le message du bloc remplace les cartes du bâtiment et le groupe « Logements sociaux », titre compris ; le groupe « Autorisations d'urbanisme » suit quand même, puisqu'il vient de la parcelle.
- Sources : « RNB, BDNB (CSTB) », en entier « Référentiel national des bâtiments ; BDNB (CSTB), à partir des fichiers fonciers (DGFiP), de la BD TOPO (IGN), du répertoire des logements locatifs des bailleurs sociaux (SDES) et des autorisations d'urbanisme Sitadel (SDES) ».

### Rénovation

Les règles communes aux dessins de la fiche (choix d'une légende, bande encre, téléphone) sont dans la [direction de design](../design.md), « Les dessins et leurs légendes ». Le bloc dessine le sous-sol sous le bâtiment et y pose cinq légendes, dans cet ordre : Solaire thermique (toit), Géothermie sur sondes (boucle), Géothermie sur nappe (puits), Réseau de chaleur (tuyau), Patrimoine (panneau). Le bâtiment dessiné est un immeuble à toit plat pour une adresse d'immeuble, et une maison dans tous les autres cas : c'est la règle de l'en-tête et de tous les dessins de la fiche. Le dessin est schématique, il n'imite ni la forme ni la taille du vrai bâtiment.

- **Solaire thermique** : « Favorable », « Peu favorable » ou « Non renseigné », expliqué par « Des capteurs sur le toit peuvent chauffer l'eau. »
- **Géothermie sur sondes** et **Géothermie sur nappe** : le même verdict, « Non renseigné » quand il manque ; pour la nappe, « Potentiel non connu » quand son potentiel est inconnu. L'explication ajoute, le régime connu, celui de la géothermie de minime importance : « Il faut une déclaration simple. », « Il faut une déclaration, avec l'avis d'un expert agréé. » ou « Le projet sort du régime simplifié : il faut une autorisation. », puis, pour une nappe peu favorable, la raison : « La nappe a un potentiel faible. » ou « Il n'y a pas la place pour deux puits sur la parcelle. »
- **Réseau de chaleur** : la distance au réseau, « Déjà raccordé », « À moins de 100 m », « De 100 à 200 m », « De 200 à 400 m », « À plus de 400 m » ou « Distance non connue » ; « Aucun repéré près d'ici » quand rien n'est repéré. L'explication donne l'état du réseau, « Réseau existant. » ou « Réseau en construction ou en projet. », quand il est connu, puis la phrase du périmètre prioritaire, puis la phrase d'estimation.
- **Patrimoine** : « Aucune protection repérée », « Monument historique », « Aux abords d'un monument » ou « Repéré par le PLU ». L'explication donne, dans l'ordre, le nom du monument tel que la source l'écrit avec sa première lettre en capitale et sa distance quand elle est connue (« Château de Thégra. », « Eglise saint-roch, à 90 m. » ; la distance s'arrondit comme celle des services à proximité), la phrase sur les travaux selon le statut, la phrase du périmètre patrimonial du PLU, puis la note du PLU.

Le tuyau du réseau de chaleur est pointillé quand le réseau n'est pas repéré près du bâtiment ou que son état est inconnu, plein sinon ; le panneau du patrimoine est pointillé quand aucune protection n'est repérée.

Sous le dessin, les colonnes blanches :

- « Avant de vous lancer », seulement quand la source donne une indication sur les énergies renouvelables : « C'est une première indication, calculée pour chaque bâtiment à partir de données nationales. Elle ne remplace pas l'étude d'un professionnel. »
- « Le dessin » : « C'est une illustration : il ne montre pas les équipements du bâtiment. Les profondeurs ne sont pas à l'échelle. »
- « Pour quel bâtiment ? », seulement pour un groupe de bâtiments accolés : « Ces informations portent sur un ensemble de 3 bâtiments accolés. »

Le réseau de chaleur ne donne pas d'alerte dans le résumé. L'onglet Énergie peut indiquer un chauffage par réseau de chaleur alors que ce bloc ne dit pas le bâtiment raccordé : chaque onglet garde sa source. Le patrimoine ne donne pas d'alerte dans le résumé.

Sans bâtiment rattaché ou sans données de la BDNB, aucun dessin : le message du bloc seul, puis la source (voir « Messages »).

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

- Le bloc « Services » montre les [services à proximité](services-proximite.md) le long de rues, et la connexion de l'adresse sur le câble sous ces rues. Sources : « ARCEP, BPE (Insee), Éducation nationale, Tisséo », dépliées en deux lignes, chacune avec sa date : « Ma connexion internet (ARCEP), situation au 30 septembre 2026 », puis « Base permanente des équipements 2025 (Insee), Annuaire de l'éducation (ministère de l'Éducation nationale), réseau Tisséo (licence ODbL) ». La source est la même quand l'adresse est inconnue de l'ARCEP.
- Le bloc [Risques](risques-adresse.md). Source : « Géorisques ».

#### Internet

- Le câble sous les rues porte la légende « Internet », d'après l'ARCEP, l'autorité qui suit le déploiement de la fibre : « Fibre disponible », « Fibre disponible en partie », « Fibre non disponible » ou « Non renseigné ». Son trait est plein quand la fibre est disponible, même en partie, et pointillé sinon. Il vient de la fiche elle-même : il s'affiche aussi pendant le chargement des services à proximité et quand ils ne répondent pas, avant leurs messages.
- Une fois choisie, la légende explique la part des bâtiments, le débit puis les opérateurs, une ligne chacun. La part n'apparaît que quand la fibre ne couvre qu'une partie des immeubles : « Dans 1 bâtiment sur 2 recensés par l'ARCEP à cette adresse » (« Dans 2 bâtiments sur 3 recensés… »). Ce nombre de bâtiments est celui de l'ARCEP, qui compte autrement que l'onglet Bâtiment.
- Sans fibre, l'explication porte « Au 30 septembre 2026 ». Pour une adresse inconnue de l'ARCEP, elle porte le message réservé à cette adresse (voir « Messages »), et la colonne « La connexion » disparaît.
- Un débit est le meilleur débit en réception proposé : « De 0,5 à 4 Mbit/s », « De 2 à 10 Mbit/s », « De 6 à 25 Mbit/s », « De 20 à 100 Mbit/s », « De 100 Mbit/s à 1 Gbit/s » ou « 1 Gbit/s et plus ».
- Les opérateurs sont tous listés, dans l'ordre de la source : « Proposé par Free, Orange, SFR » (« Proposée » pour la fibre, la radio et la 4G fixe). Sans opérateur connu, la ligne est omise.
- La colonne « La connexion » reprend la phrase actuelle sur les débits, sauf pour une adresse inconnue de l'ARCEP ; la colonne « Les autres accès à internet », quand il y en a, donne une ligne par accès proposé (câble, cuivre et, sans fibre, les accès sans fil), avec le débit et les opérateurs.

### Quartier

- Son titre nomme le quartier IRIS de l'adresse : « Quartier : Le Château », y compris pour une commune que l'Insee ne découpe pas en quartiers (« Quartier : Pechbusque »).
- À gauche, le terrain à la forme du quartier, dessiné comme un morceau de sol : rectangulaire tant que la forme n'est pas lue, ou si elle ne peut pas l'être, sans message — seul le contour du quartier voyage jusqu'au navigateur. Deux légendes de prix y sont posées : « Prix d'une maison », choisie à l'ouverture, et « Prix d'un appartement ». En choisir une l'affiche en bandeau, avec sa valeur (« 3 960 € le m² ») et son explication (« Prix médian de 65 ventes de maisons du quartier, de 2021 à 2025. »). Sous 5 ventes, la valeur est « Données insuffisantes » et l'explication « Moins de 5 ventes de maisons dans le quartier sur la période. » (voir [Prix du quartier](prix-quartier.md)). En chargement, la valeur est « … » et l'explication « Chargement des prix… » ; en panne, « Indisponible pour le moment » et « Les prix n'ont pas pu être lus. ».
- À droite, une maison par étiquette énergie, plus haute quand il y en a plus, sous « 581 diagnostics dans le quartier » (« 1 diagnostic… ») et « Une maison par étiquette énergie, plus haute quand il y en a plus. ». Quand aucun DPE publié n'indique d'étiquette énergie, en chargement et en panne, un message remplace les maisons, leur titre et leur phrase ; un quartier introuvable affiche celui de la panne.
- Sous le dessin, trois colonnes. « Louer dans la commune » : le loyer estimé au m² d'un appartement et celui d'une maison (« 13,5 € le m² », charges comprises ; « Aucune estimation » quand la commune n'en a pas pour ce type de bien ; « … » en chargement ; « Indisponible pour le moment » en panne ; voir [Loyers de la commune](loyers-commune.md)). « L'été en ville », seulement pour un quartier étudié : « Îlot de chaleur », son écart maximal estimé (« +6,5 °C ») et son niveau, « Écart maximal estimé, moins marqué qu'ailleurs » sous 6,5 °C, « Écart maximal estimé, dans la moyenne » de 6,5 à moins de 7,5 °C, « Écart maximal estimé, plus marqué qu'ailleurs » à partir de 7,5 °C. Elle n'apparaît pas pour un quartier non étudié : c'est une exception voulue à la règle qui annonce une donnée absente. « Aller plus loin » : le lien « Voir le quartier Le Château », présenté en bouton, ouvre la [page du quartier](page-quartier.md).
- Pour une commune que l'Insee ne découpe pas en quartiers, les textes disent « de la commune » et « cette commune », et le bouton « Aller plus loin » porte « Voir la fiche de la commune » et ouvre la [page de la commune](page-commune.md).
- Sous 960 px, dans l'ordre : le terrain, la liste des deux prix, les maisons par étiquette, les colonnes, la source.
- Ce sont des agrégats du quartier : le bloc ne montre aucune vente individuelle.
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

| Situation                                                  | Ce qui s'affiche                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Aucun DPE                                                  | « Aucun DPE publié »                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Pas d'année                                                | « Année inconnue »                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Pas de surface                                             | « Surface non renseignée »                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Pas d'étiquette, de type, de date                          | « Étiquette non renseignée », « Type non renseigné », « DPE non daté »                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Pas de bâtiment                                            | « Aucun bâtiment rattaché », dans les blocs Bâtiment (les autorisations d'urbanisme suivent), Rénovation, Copropriété et Références, et sous « Électricité réellement consommée » du bloc Énergie                                                                                                                                                                                                                                                                                                                        |
| Bâtiment inconnu de la BDNB                                | « Aucune donnée de la BDNB pour ce bâtiment », dans le bloc Bâtiment, suivi de la seule colonne « Identifiant » puis des autorisations d'urbanisme, à la place du dessin et des autres colonnes ; ce message remplace aussi tout le bloc Rénovation, le bloc Copropriété et les chiffres du groupe « Électricité réellement consommée »                                                                                                                                                                                  |
| Pas de consommation d'électricité publiée pour le bâtiment | « Aucune consommation publiée pour ce bâtiment : elle ne l'est que pour des immeubles d'au moins 10 logements. », sous « Électricité réellement consommée »                                                                                                                                                                                                                                                                                                                                                              |
| Ligne du bloc Bâtiment manquante                           | « Usage non renseigné », « Matériau non renseigné », « Non renseigné » pour les niveaux et les logements, « Non renseignée » pour la hauteur. Une légende sans valeur explique « Cette source ne donne pas cette information. »                                                                                                                                                                                                                                                                                          |
| Pas d'indication sur les énergies renouvelables            | Les trois légendes d'énergies renouvelables valent « Aucune indication » et sont expliquées par « Aucune indication sur les énergies renouvelables pour ce bâtiment. » ; la colonne « Avant de vous lancer » manque ; ce message n'existe que sur la fiche, pas dans le panneau de la carte                                                                                                                                                                                                                              |
| Pas de protection repérée au titre du patrimoine           | La légende « Patrimoine » vaut « Aucune protection repérée » et son explication dit « Cette source n'identifie ni les sites patrimoniaux remarquables ni les sites classés ou inscrits : vérifiez en mairie avant des travaux extérieurs. » ; le panneau du dessin est pointillé ; ce message n'existe que sur la fiche, pas dans le panneau de la carte                                                                                                                                                                 |
| Pas de réseau de chaleur repéré                            | La légende « Réseau de chaleur » vaut « Aucun repéré près d'ici » et son explication donne « Les maisons sont rarement étudiées. » puis la phrase d'estimation ; le tuyau du dessin est pointillé ; ce message n'existe que sur la fiche, pas dans le panneau de la carte                                                                                                                                                                                                                                                |
| Pas d'immeuble ni de groupe de logements sociaux recensé   | « Aucun immeuble ou groupe de logements sociaux recensé ici. Un logement social isolé n'est pas signalé. », sous « Logements sociaux » du bloc Bâtiment, à la place de ses lignes et de sa phrase ; ce message n'existe que sur la fiche, pas dans le panneau de la carte                                                                                                                                                                                                                                                |
| Pas d'autorisation d'urbanisme repérée                     | « Aucune autorisation d'urbanisme repérée sur cette parcelle depuis 2013. Les extensions de maison sans nouveau logement, les piscines et les ravalements ne sont en principe pas recensés ici. Une autorisation que la source ne relie pas à une parcelle précise n'apparaît pas. », avec « sur ces parcelles » quand l'adresse en a plusieurs, sous « Autorisations d'urbanisme » du bloc Bâtiment, à la place de ses cartes et de ses phrases ; ce message n'existe que sur la fiche, pas dans le panneau de la carte |
| Pas de parcelle, pour les autorisations d'urbanisme        | « Parcelle inconnue : les autorisations d'urbanisme ne peuvent pas être recherchées. », sous « Autorisations d'urbanisme » du bloc Bâtiment ; ce message n'existe que sur la fiche, pas dans le panneau de la carte                                                                                                                                                                                                                                                                                                      |
| Adresse inconnue de l'ARCEP                                | « L'ARCEP, l'autorité qui suit le déploiement de la fibre, ne donne pas d'information pour cette adresse. Cela ne veut pas dire que la fibre n'y est pas disponible. », dans l'explication de la légende « Internet » du bloc Services, à la place de la phrase sur les débits ; ce message n'existe que sur la fiche, pas dans le panneau de la carte                                                                                                                                                                   |
| Pas de copropriété immatriculée                            | « Aucune immatriculée ici », puis « Aucune copropriété immatriculée n'est rattachée à ce bâtiment. » et le rappel de l'obligation d'immatriculation                                                                                                                                                                                                                                                                                                                                                                      |
| Aucun lot d'une sorte                                      | « Aucun », puis « Le registre ne compte aucun lot d'habitation. » ou « Le registre ne compte aucune place de stationnement. »                                                                                                                                                                                                                                                                                                                                                                                            |
| Nombre de lots d'habitation ou de stationnement inconnu    | « Non renseigné », puis « Le registre ne donne pas ce nombre. » Lorsque le nombre est nul ou inconnu, l'immeuble reste sans cases pour l'habitation ou sans sous-sol pour le stationnement, avec le repère sur l'herbe.                                                                                                                                                                                                                                                                                                  |
| Autre information manquante sur la copropriété             | « Non renseigné » pour le syndic ou son mandat, « Nom non renseigné », « Nombre de lots non renseigné » pour le total, « Période de construction non renseignée »                                                                                                                                                                                                                                                                                                                                                        |
| Une valeur absente du DPE décrit, dans l'onglet Énergie    | « Non renseigné » ou « Non renseignée », sur sa ligne ou dans sa légende : type, surface, année, consommation, coût, confort d'été, climatisation, isolation, chauffage, eau chaude, ventilation. Sur la fiche seulement, pas dans le panneau de la carte                                                                                                                                                                                                                                                                |
| Pas de parcelle, pas de quartier                           | « Parcelle inconnue », « Quartier inconnu »                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Adresse inconnue                                           | Une page « Adresse introuvable »                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Le service ne répond pas                                   | « Informations indisponibles pour le moment », avec un retour à la carte                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

Ces formules sont les mêmes que dans le panneau de la carte, sauf pour un immeuble.

## Limites

- Pas d'estimation de prix, ni de calcul de DPE, ni de comparaison entre habitations.
- Pas de détail de chacun des DPE d'une adresse.
- Ni propriétaire, ni nom de syndic : aucune donnée n'identifie une personne.
- Pas de nombre de pièces par logement ; les surfaces sont celles des appartements diagnostiqués.
- Les DPE de l'ancienne méthode (avant juillet 2021) ne sont pas repris.
- La page n'est pas indexée et ne montre aucune vente.
