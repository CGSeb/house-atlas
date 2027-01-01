# Services à proximité

Depuis la fiche d'une habitation, l'onglet « Services » montre les services du quotidien rangés le long de rues, et la connexion internet de l'adresse sous ces rues. Sur grand écran, le détail du choix se lit dans une colonne réservée à droite du dessin ; sur téléphone, dans la ligne choisie d'une liste. Les règles communes aux dessins de la fiche (choix d'une légende, téléphone) sont dans la [direction de design](../design.md), « Les dessins et leurs légendes » ; la bande encre sous le dessin n'existe pas dans cet onglet, le panneau de droite la remplace.

## Les rues

Quatre rues, dans cet ordre, chacune d'une couleur : Transports en bleu, Éducation en violet, Santé en rose, Commerces et services en ambre. Sur chaque rue, les services sont dessinés et posés dans une bande de distance : « Moins de 250 m », « 250 à 500 m », « 500 m à 1 km », « Plus de 1 km ». Une distance de plus de 1 km n'est pas grisée : c'est la bande ciel de derrière la rue qui la situe.

Une distance de moins de 1 km s'écrit en mètres, arrondie à la dizaine (« 450 m ») ; à partir de 1 km, en kilomètres avec une décimale (« 1,8 km »). Les distances sont à vol d'oiseau, du point de l'adresse au point du service.

Chaque service présent porte une légende : le dessin porte son nom court, le bouton du choix son nom et sa valeur, la distance. Le détail du choix se lit une seule fois, dans le panneau.

- **Transports** : l'arrêt Tisséo le plus proche, nommé « Arrêt Mapad » dans la bande, avec ses lignes en pastilles comme aujourd'hui ; la station de métro ou de tram la plus proche, « Station Argoulets », avec ses seules lignes de métro et de tram, qui disparaît quand c'est le même arrêt ; la gare SNCF la plus proche, « Gare Montrabé » avec le nom tel que la source le donne, « Gare » sans nom, expliquée par « La gare SNCF la plus proche. ».
- **Éducation** : la crèche, l'école maternelle, l'école élémentaire, le collège et le lycée les plus proches, dans cet ordre sur la rue. Une légende de dessin porte le type seul (« Crèche », « Maternelle »…) ; la bande porte le nom de l'établissement tel que la source le donne, sans y répéter le type, puis explique le secteur (« Public. », « Privé sous contrat. », « Privé hors contrat. ») et le nombre d'établissements de ce type à moins de 1 km.
- **Santé** et **Commerces et services** : le type du service, jamais son nom, car le nom d'un commerce ou d'un cabinet est souvent celui d'une personne : Médecin, Pharmacie, Urgences, puis Boulangerie, Alimentation, Poste. La bande explique le nombre à moins de 1 km : « 3 pharmacies à moins de 1 km. », « 1 pharmacie à moins de 1 km. », « Aucune pharmacie à moins de 1 km. », avec le pluriel de chaque sorte (« médecins généralistes », « services d'urgences », « commerces alimentaires »…).

Un établissement hors contrat compte comme les autres. Une école primaire compte à la fois comme école maternelle et comme école élémentaire. Les sections et les écoles post-bac seules ne comptent pas comme lycées. Une crèche est un établissement d'accueil du jeune enfant ou une micro-crèche. Un commerce alimentaire est une supérette, une épicerie, un supermarché ou un hypermarché. Un bureau de poste peut être un bureau, un relais ou une agence postale.

Un service introuvable à moins de 5 km n'a pas de légende : sa phrase (« Aucun collège à moins de 5 km », « Aucun arrêt Tisséo à moins de 5 km »…) finit sa rue, une par ligne. Les services sont cherchés jusqu'à 5 km, même hors de la commune de l'adresse.

## Le câble internet

Sous les rues, un câble traverse le sol et porte la légende « Internet » : « Fibre disponible », « Fibre disponible en partie », « Fibre non disponible » ou « Non renseigné ». Son trait est plein quand la fibre est disponible, même en partie, et pointillé sinon. Une fois choisie, son détail explique dans le panneau la part des bâtiments, le débit puis les opérateurs, une ligne chacun ; « Au 30 septembre 2026 » quand il n'y a pas de fibre ; le message réservé à l'adresse inconnue de l'ARCEP quand l'ARCEP ne dit rien.

Le choix suit les données tant que la personne n'a pas choisi : à l'ouverture et pendant le chargement, c'est « Internet » ; à l'arrivée des services, le service le plus proche le remplace ; sans aucun service, « Internet » reste. Une fois que la personne a choisi une légende, le choix est gardé, y compris quand des données arrivent et quand on change d'onglet ou de largeur.

## Le panneau du détail

À partir de 960 px, une colonne réservée à droite du dessin présente le détail du seul élément choisi : son nom, sa valeur (la distance ou l'état de la fibre), puis son explication. Le panneau commence en haut de la zone des rues, ou à côté du câble quand les rues sont absentes ; pendant la lecture des rues, son haut reste visible sous la barre d'onglets, puis il sort avec le dessin, sans recouvrir les colonnes ni la source. Si le détail est plus haut que l'espace disponible sous les onglets, il se lit en le faisant défiler dans le panneau, à la souris comme au clavier ; un nouveau choix présente le détail depuis son début. Le détail n'apparaît qu'une fois : pas de bande encre sous le câble sur grand écran.

## Les colonnes

Sous le dessin, des colonnes blanches, une par sujet, puis la source repliée :

- « Les distances », « Elles sont à vol d'oiseau : le trajet réel est plus long. »
- « L'école », « L'école la plus proche n'est pas forcément celle du secteur de l'adresse : la commune fixe la carte scolaire. »
- « La connexion », la phrase sur les débits : « Un débit est un maximum en réception : il dépend aussi de l'offre choisie et de l'installation. Seul un opérateur peut confirmer le raccordement d'un logement. » Cette colonne disparaît pour une adresse inconnue de l'ARCEP.
- « Les autres accès à internet », quand il y en a : une ligne par accès proposé (câble, cuivre et, sans fibre, les accès sans fil), avec le débit et les opérateurs, et la part des immeubles quand l'accès n'en couvre qu'une partie.

Les deux premières colonnes n'apparaissent qu'une fois les services chargés. Pendant le chargement ou en panne, le dessin garde le câble et « Internet », et le message prend la place des rues : « Chargement des services à proximité… », puis « Les services proches de cette adresse sont indisponibles pour le moment. » si les services ne répondent pas alors que le reste de la fiche répond.

## Téléphone

Le dessin laisse place à une liste des mêmes légendes, avec le nom, la couleur du groupe et la valeur ; la ligne choisie montre son explication. Les colonnes s'empilent sous la liste, dans le même ordre.

## Sources et messages

- Le bloc précise ses sources : « ARCEP, BPE (Insee), Éducation nationale, Tisséo », dépliées en deux lignes, chacune avec sa date : « Ma connexion internet (ARCEP), situation au 30 septembre 2026, données récupérées le <date> », puis « Base permanente des équipements 2025 (Insee), Annuaire de l'éducation (ministère de l'Éducation nationale), réseau Tisséo (licence ODbL), données récupérées le <date> ».
- Pour une adresse que l'ARCEP ne connaît pas, la légende « Internet » vaut « Non renseigné » et son explication est le message réservé : « L'ARCEP, l'autorité qui suit le déploiement de la fibre, ne donne pas d'information pour cette adresse. Cela ne veut pas dire que la fibre n'y est pas disponible. »

## Limites

- Pas de services sur la fiche quartier ni sur la carte.
- Pas de distance à pied, en voiture ou en transports, ni d'horaires ou de fréquences.
- Pas de carte scolaire ni d'indice de position sociale des écoles.
- Seul le réseau Tisséo est couvert : ni TER, ni cars régionaux, ni transport à la demande.
- Les autres équipements (sport, culture, spécialistes, services publics) ne sont pas repris.
