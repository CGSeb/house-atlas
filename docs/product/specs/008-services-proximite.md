# 008 · Services à proximité

Statut : fait
Dépend de : 002
Vérifiée : 2026-11-20

## Objectif utilisateur

Depuis la fiche d'une habitation, je sais à quelle distance se trouvent les écoles, les soins, les commerces et les transports du quotidien.

## Critères d'acceptation

- [x] La fiche habitation montre un bloc « Services à proximité » juste avant le bloc des parcelles. Il a quatre groupes, dans cet ordre : Éducation, Santé, Commerces et services, Transports.
- [x] Chaque groupe donne une ligne par service, dans l'ordre de la liste des Données : le plus proche avec sa distance, et le nombre à moins de 1 km (« Boulangerie : la plus proche à 450 m, 3 à moins de 1 km »). Sans aucun à moins de 1 km, la ligne donne seulement le plus proche (« Bureau de poste : le plus proche à 1,8 km »).
- [x] Une distance de moins de 1 km s'écrit en mètres, arrondie à la dizaine (« 450 m ») ; à partir de 1 km, en kilomètres avec une décimale (« 1,8 km »).
- [x] Les écoles, collèges et lycées sont nommés, avec leur secteur entre parenthèses : « public », « privé sous contrat » ou « privé hors contrat » (« Collège : Collège Jean Rostand (public), à 1,1 km »). Un établissement hors contrat compte comme les autres dans le plus proche et dans le nombre. Les autres services ne sont pas nommés, car le nom d'un commerce ou d'un cabinet est souvent celui d'une personne.
- [x] Transports : l'arrêt Tisséo le plus proche, avec sa distance et ses lignes (« Arrêt Aérostiers, à 210 m : bus 51, 72, 83, 84 »), même loin (jusqu'à 5 km) ; puis la station de métro ou de tram la plus proche si ce n'est pas le même arrêt (« Station Balma-Gramont, à 1,4 km : métro A ») ; puis la gare la plus proche (« Gare Montrabé, à 4,3 km »).
- [x] Le bloc précise : « Distances à vol d'oiseau, le trajet réel est plus long. » et, sous l'éducation : « L'école la plus proche n'est pas forcément celle du secteur de l'adresse : la commune fixe la carte scolaire. »
- [x] Les lignes s'intitulent, dans l'ordre : Crèche, École maternelle, École élémentaire, Collège, Lycée ; Médecin généraliste, Pharmacie, Service d'urgences ; Boulangerie, Commerce alimentaire, Bureau de poste ; Arrêt, Station de métro ou de tram, Gare. « Le plus proche » s'accorde au service (« la plus proche » pour une crèche, une pharmacie, une boulangerie). Une ligne qui nomme l'établissement (écoles, collèges, lycées) donne son nom à la place de « le plus proche ».
- [x] Un service introuvable à moins de 5 km s'annonce par sa formule : « Aucune crèche à moins de 5 km », « Aucune école maternelle… », « Aucune école élémentaire… », « Aucun collège… », « Aucun lycée… », « Aucun médecin généraliste… », « Aucune pharmacie… », « Aucun service d'urgences… », « Aucune boulangerie… », « Aucun commerce alimentaire… », « Aucun bureau de poste… », « Aucun arrêt Tisséo… », « Aucune station de métro ou de tram… », « Aucune gare… », chacune finissant par « à moins de 5 km ».
- [x] Le bloc indique ses sources : « Sources : Base permanente des équipements 2025 (Insee), Annuaire de l'éducation (ministère de l'Éducation nationale), réseau Tisséo (licence ODbL), données récupérées le <date> ».
- [x] Si les services ne répondent pas alors que le reste de la fiche répond, le bloc affiche « Les services proches de cette adresse sont indisponibles pour le moment. » et le reste de la fiche s'affiche. Une adresse inconnue garde le comportement de la spec 002 (« Adresse introuvable »).

## Données

Nouvelles tables remplies par le pipeline. L'extrait garde les équipements et les arrêts situés à moins de 5 km d'une adresse de l'extrait, même hors des communes pilotes : les services les plus proches de Pechbusque sont presque tous dans les communes voisines.

- **Distance** : à vol d'oiseau, du point de l'adresse au point de l'équipement ou de l'arrêt. Un équipement sans coordonnées n'est pas retenu.
- **Éducation** :
  - Crèche : types BPE `D502` (établissement d'accueil du jeune enfant) et `D509` (micro-crèche).
  - École maternelle, école élémentaire, collège, lycée : l'annuaire de l'éducation (`fr-en-annuaire-education`), établissements à l'état `OUVERT`. École maternelle : nature 101 ou 103, ou nature 151 ou 153 avec `ecole_maternelle = 1`. École élémentaire : nature 151 ou 153 avec `ecole_elementaire = 1`. Une école primaire compte donc dans les deux lignes. Collège : nature 340. Lycée : natures 300, 301, 302, 306 et 320 ; les sections (334, 335, 390) et les écoles post-bac seules (400) ne comptent pas.
  - Nom : `nom_etablissement`, première lettre en majuscule. Secteur : « public » si `statut_public_prive` vaut `Public` ; sinon « privé hors contrat » si `type_contrat_prive` vaut `HORS CONTRAT`, et « privé sous contrat » pour tous les autres contrats (contrat d'association de toutes ou d'une partie des classes, établissement agricole sous contrat).
- **Santé**, types BPE : Médecin généraliste `D265`, Pharmacie `D307`, Service d'urgences `D106`.
- **Commerces et services**, types BPE : Boulangerie `B207`, Commerce alimentaire `B201`, `B202`, `B105` et `B104` (supérette, épicerie, supermarché, hypermarché), Bureau de poste `A206`, `A207` et `A208` (bureau, relais et agence postale).
- **Transports** :
  - Arrêts : le GTFS du réseau Tisséo (transport.data.gouv.fr, licence ODbL). Un arrêt est une zone d'arrêt (`location_type = 1`), à son point ; ses lignes sont celles des trajets qui desservent ses quais (`stop_times`, `trips`, `routes`).
  - Lignes : « métro » pour `route_type` 1, « tram » pour 0, « téléphérique » pour 6, « bus » pour 3, suivi de `route_short_name` ; triées par mode (métro, tram, téléphérique, bus) puis par nom.
  - Gare : types BPE `E107`, `E108` et `E109` (gares SNCF d'intérêt national, régional et local), nommée par `NOMRS`, chaque mot avec une majuscule initiale, y compris après un trait d'union (« LABÈGE INNOPOLE » devient « Labège Innopole »).
- **Date des sources** : la date de récupération de chaque source (`retrievedOn` de ses tables dans le manifeste).
- **Contrôles** : chaque adresse de l'extrait a au moins un arrêt Tisséo à moins de 5 km ; chaque équipement retenu a des coordonnées dans la zone de l'extrait.

## Preuve attendue

Une fiche `verify` avec une adresse du centre de Balma, une adresse de Pechbusque dont les services les plus proches sont hors de la commune, et une adresse proche de la station Balma-Gramont, chaque distance et chaque compte étant recoupés avec `verify db`. Des tests e2e de l'API sur le bloc complet et sur un service absent.

## Hors périmètre

Les services sur la fiche quartier et sur la carte. Les distances à pied, en voiture ou en transports, et les horaires ou fréquences de passage. La carte scolaire et l'indice de position sociale des écoles. Les autres réseaux de transport (TER, cars régionaux liO) et le transport à la demande. Les autres types d'équipements de la BPE (sport, culture, médecins spécialistes, services publics).
