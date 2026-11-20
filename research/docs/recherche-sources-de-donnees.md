# Atlas des maisons : recherche sur les sources de données ouvertes

État au 16 novembre 2026.

## Résumé

Le projet est faisable : les données publiques françaises permettent de décrire une habitation, son bâtiment et son quartier, et la quasi-totalité est sous Licence Ouverte 2.0.

- Le plus gros du croisement existe déjà dans la **BDNB** (CSTB), qui rattache DPE, ventes et caractéristiques au bâtiment. Le projet a intérêt à partir d'elle.
- Sur 35 sources passées en revue, 23 sont confirmées actives, 10 le sont partiellement et 2 n'ont pas pu être vérifiées : Météo-France et GRDF. Géorisques, vérifiée le 20 novembre 2026, est partielle : sa licence n'a pas été lue (voir « Ce qui reste à vérifier »). Aucune n'a été trouvée arrêtée.
- Les jointures de 12 sources centrales ont été vérifiées sur leurs schémas réels (voir « Jointures vérifiées »).
- Quatre changements touchent directement le code à écrire : le géocodage de la BAN a déménagé, le jeu DPE a changé d'identifiant, Sitadel a changé de plateforme et les fiches IGN ont migré vers cartes.gouv.fr.

## Objectif du projet

Le projet vise deux atlas qui s'appuient l'un sur l'autre.

- **Atlas des données** : l'inventaire documenté des bases publiques utiles pour décrire une habitation et son environnement, avec pour chacune son contenu, sa maille, sa licence et son point d'accès. Ce document en est la première version.
- **Atlas des maisons** : un site qui restitue ces données à trois niveaux, la fiche d'une habitation, la carte et les statistiques de quartier.

Le niveau de détail visé est celui qui sert à un particulier : étiquette énergétique, année de construction, surface, prix de vente, risques, services proches. Les données brutes plus techniques restent disponibles pour les outils construits ensuite, comme le calcul de DPE ou l'estimation de prix.

## Méthode de vérification

Chaque source a été vérifiée le 16 novembre 2026 en ouvrant sa page officielle, ou à défaut sa fiche sur data.gouv.fr. La colonne « État » des tableaux utilise trois valeurs :

- **Confirmé** : la page officielle ou la fiche data.gouv.fr a été lue, la source est active et la date indiquée y figure.
- **Partiel** : la source existe et semble active, mais un point important (date, licence, API) n'a pas pu être lu.
- **Non vérifié** : la page n'a pas pu être lue ; l'information vient de connaissances antérieures.

Aucun fichier volumineux n'a été téléchargé : les URL de téléchargement sont celles annoncées par les pages, pas des liens testés.

## Clés de jointure

Quatre identifiants permettent de relier toutes les bases entre elles.

| Clé | Référentiel | Contenu | Où le récupérer | État |
|---|---|---|---|---|
| Adresse | Base Adresse Nationale (BAN) | Adresses géolocalisées avec identifiant | Fichiers quotidiens : <https://adresse.data.gouv.fr/outils/telechargements>. Géocodage : <https://data.geopf.fr/geocodage> | Confirmé. Licence Ouverte 2.0 |
| Parcelle | Cadastre, version Etalab du PCI | Parcelles, sections, bâtiments du plan | <https://cadastre.data.gouv.fr/datasets/cadastre-etalab> (GeoJSON, Shapefile, GeoParquet). API : <https://apicarto.ign.fr/api/doc/cadastre> | Confirmé, millésime septembre 2026. API Carto : partiel |
| Bâtiment | Référentiel National des Bâtiments (RNB) | Identifiant unique par bâtiment, adresses liées | Export : <https://www.data.gouv.fr/datasets/referentiel-national-des-batiments/>. API : <https://rnb-fr.gitbook.io/documentation/api-et-outils/api-batiments> | Confirmé. API sans clé, 20 requêtes/s, encore en version « alpha » |
| Quartier | Contours IRIS (IGN et INSEE) | Découpage infracommunal pour les statistiques | <https://www.data.gouv.fr/datasets/contours-iris-r-2> | Confirmé sur data.gouv.fr (mise à jour 10/11/2026) |

Le carroyage INSEE de 200 m complète l'IRIS pour les revenus (voir Filosofi plus bas).

## Cartographie des sources

### Bâtiment

| Source | Contenu utile | Maille | Où la récupérer | État |
|---|---|---|---|---|
| BDNB (CSTB) | Année de construction, matériaux, hauteur, usage, DPE et ventes déjà rattachés | Bâtiment | France entière : <https://www.data.gouv.fr/datasets/base-de-donnees-nationale-des-batiments/> (CSV 37 Go, GeoPackage 48 Go, dump PostgreSQL 38 Go). Par département : <https://bdnb.io/download/>. API : <https://bdnb.io/services/services_api/> | Confirmé. Millésime 2026-02.b (octobre 2026), Licence Ouverte 2.0. API « Open » sans clé : 10 000 requêtes par mois, 10 lignes par appel. Export CSV de la Haute-Garonne (631 Mo) lu le 20/11/2026 |
| BD TOPO (IGN) | Emprise, hauteur, nombre d'étages | Bâtiment | <https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_BD-TOPO> (GeoPackage, GeoParquet, par département) | Partiel : édition septembre 2026 lue sur data.gouv.fr, fiche IGN illisible |
| LiDAR HD (IGN) | Relief et toitures en 3D ; modèles dérivés MNT, MNS, MNH au pas de 50 cm | Dalles de 1 km | <https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_NUAGES-DE-POINTS-LIDAR-HD> | Partiel : produits dérivés mis à jour le 30/09/2026, couverture réelle non vérifiée |

### Énergie

| Source | Contenu utile | Maille | Où la récupérer | État |
|---|---|---|---|---|
| DPE logements existants (ADEME) | Étiquettes, surface, isolation, chauffage, consommations estimées | Logement | <https://data.ademe.fr/datasets/dpe03existant>. API : <https://data.ademe.fr/data-fair/api/v1/datasets/dpe03existant>. Dump PostgreSQL complet d'environ 70 Go | Confirmé. 16 003 705 DPE, mise à jour hebdomadaire (11/11/2026), Licence Ouverte 2.0 |
| DPE logements neufs (ADEME) | Mêmes champs pour le neuf | Logement | <https://data.ademe.fr/datasets/dpe02neuf> | Confirmé. 1 469 939 DPE, mise à jour hebdomadaire, Licence Ouverte 2.0 (lu le 20/11/2026). Près de la moitié des identifiants BAN ne désignent qu'une voie |
| DPE avant juillet 2021 (ADEME) | Ancienne méthode, non comparable | Logement | <https://data.ademe.fr/datasets/dpe-france> | Confirmé mais figé : 10,7 millions de DPE, plus mis à jour depuis 2022 |
| Consommation d'électricité par adresse (Enedis) | Consommation annuelle réelle des adresses de 10 logements ou plus | Adresse | <https://opendata.enedis.fr/datasets/consommation-annuelle-residentielle-par-adresse> | Confirmé. 3,25 millions de lignes, mise à jour du 13/10/2026, Licence Ouverte 2.0 |
| Données locales d'énergie (SDES) | Électricité, gaz, chaleur, tous gestionnaires | IRIS, commune | <https://www.statistiques.developpement-durable.gouv.fr/donnees-locales-de-consommation-denergie> | Confirmé. Millésime 2024, mise à jour annuelle |
| Gaz (GRDF) | Consommations de gaz | Adresse agrégée, IRIS | <https://opendata.grdf.fr/> | Non vérifié : portail en ligne, catalogue illisible. Le jeu SDES ci-dessus couvre aussi le gaz |

### Prix, loyers et parc

| Source | Contenu utile | Maille | Où la récupérer | État |
|---|---|---|---|---|
| DVF (DGFiP) | Ventes : prix, date, surface, pièces, terrain | Mutation, parcelle | <https://www.data.gouv.fr/datasets/demandes-de-valeurs-foncieres/> | Confirmé. Mise à jour du 12/10/2026, semestrielle (avril et octobre), cinq dernières années |
| DVF géolocalisées (Etalab) | DVF nettoyé avec coordonnées | Mutation | <https://www.data.gouv.fr/datasets/demandes-de-valeurs-foncieres-geolocalisees/> | Confirmé. Livraison du 20/10/2026 |
| DVF+ (Cerema) | DVF restructuré en base PostGIS | Mutation, local | <https://datafoncier.cerema.fr/donnees/autres-donnees-foncieres/dvfplus-open-data> | Partiel : page active, période couverte non lue |
| Carte des loyers (ministère, ANIL) | Loyers d'annonce au m² | Commune | <https://www.data.gouv.fr/datasets/carte-des-loyers-indicateurs-de-loyers-dannonce-par-commune-en-2025> | Confirmé sur data.gouv.fr. Millésime 2025, guide lu le 20/11/2026 : Licence Ouverte, mention « Estimations ANIL, à partir des données du Groupe SeLoger et de leboncoin » obligatoire |
| Sitadel (SDES) | Permis de construire délivrés depuis 2013 | Permis | <https://www.data.gouv.fr/datasets/689c42fa521ccf80ce954f83/> (renvoie vers le catalogue DiDo du SDES) | Confirmé. Mise à jour du 31/10/2026, fichiers CSV lus sur le catalogue DiDo |
| Registre des copropriétés (Anah) | Lots, date de création, syndic, procédures | Copropriété | <https://www.data.gouv.fr/datasets/registre-national-dimmatriculation-des-coproprietes> | Confirmé, Licence Ouverte 2.0. Fichier le plus récent sur data.gouv.fr : 3e trimestre 2025 (lu le 20/11/2026) |
| RPLS (SDES) | Logements sociaux : type, pièces, surface, année, DPE | Logement | <https://www.data.gouv.fr/datasets/donnees-detaillees-au-logement-du-repertoire-des-logements-locatifs-des-bailleurs-sociaux-rpls> | Confirmé. États au 1er janvier 2022 à 2025 |

### Risques et urbanisme

| Source | Contenu utile | Maille | Où la récupérer | État |
|---|---|---|---|---|
| Géorisques | Inondation, retrait-gonflement des argiles, radon, séismes, sites industriels | Adresse, zone | <https://www.georisques.gouv.fr/doc-api>. Fiche : <https://www.data.gouv.fr/dataservices/api-georisques> | Partiel le 20/11/2026 : API sans jeton, archive GASPAR (`files.georisques.fr/GASPAR/gaspar.zip`) et zones d'argiles en WFS (`mapsref.brgm.fr/wxs/georisques/risques`) ; licence non lue |
| Géoportail de l'urbanisme | Zonage du PLU, servitudes | Zone | <https://www.geoportail-urbanisme.gouv.fr/>. API : <https://apicarto.ign.fr/api/doc/gpu> | Partiel : site actif (12 797 documents d'urbanisme), API et licence non lues |

### Population et services

| Source | Contenu utile | Maille | Où la récupérer | État |
|---|---|---|---|---|
| Recensement, logement (INSEE) | Type, taille et âge des logements, statut d'occupation | IRIS | <https://api.insee.fr/melodi/file/DS_RP_LOGEMENT_PRINC_IRIS/DS_RP_LOGEMENT_PRINC_IRIS_2023_CSV_FR> | Confirmé sur data.gouv.fr. Recensement 2023 |
| Filosofi carroyé (INSEE) | Revenus, composition des ménages | Carreau de 200 m | <https://www.insee.fr/fr/statistiques/7655475> (millésime 2019) | Partiel : un millésime 2021 existe d'après data.gouv.fr, sa fiche INSEE n'a pas été trouvée |
| Base permanente des équipements (INSEE) | Commerces, santé, écoles, sport : 235 types | Point | <https://www.insee.fr/fr/metadonnees/source/serie/s1161> | Confirmé. BPE 2025 |
| Annuaire de l'éducation et IPS | Établissements scolaires, indice de position sociale | Point | <https://data.education.gouv.fr/explore/dataset/fr-en-annuaire-education/> | Partiel. Annuaire vérifié le 20/11/2026 : mis à jour chaque jour, Licence Ouverte 2.0. IPS des écoles arrêté à 2021, non relu |
| Transports (point d'accès national) | Arrêts et horaires au format GTFS | Point | <https://transport.data.gouv.fr/> | Confirmé. 76,8 % de la population couverte. Réseau Tisséo (Toulouse) vérifié le 20/11/2026 : GTFS du 19/11/2026, licence ODbL |
| Ma connexion internet (ARCEP) | Fibre et débits disponibles | Immeuble | <https://www.data.gouv.fr/datasets/ma-connexion-internet/> et <https://data.arcep.fr/fixe/maconnexioninternet/index.html> | Partiel : fichiers présents, date non lue ; mise à jour annoncée trimestrielle |
| OpenStreetMap | Voirie, espaces verts, commerces | Point, polygone | <https://download.geofabrik.de/europe/france.html> | Confirmé. Extrait du 15/11/2026, licence ODbL, métropole seule |

### Cadre de vie, fiscalité et climat

| Source | Contenu utile | Maille | Où la récupérer | État |
|---|---|---|---|---|
| Cartes de bruit stratégiques | Zones exposées au bruit routier et ferroviaire | Zone | Jeux par département sur data.gouv.fr, recherche « carte de bruit stratégique » | Partiel : aucun jeu national trouvé, seulement des jeux départementaux |
| Qualité de l'air (Atmo France) | Indice ATMO quotidien | Commune | <https://www.atmo-france.org/> (portail Atmo Data) | Partiel : site actif, API et licence non lues |
| Eau potable (Hub'Eau) | Résultats du contrôle sanitaire | Commune | <https://hubeau.eaufrance.fr/page/api-qualite-eau-potable> | Confirmé. API sans clé, alimentée le 15/11/2026 |
| Délinquance (SSMSI) | Faits enregistrés par type, 2016 à 2025 | Commune | <https://www.data.gouv.fr/datasets/bases-statistiques-communale-departementale-et-regionale-de-la-delinquance-enregistree-par-la-police-et-la-gendarmerie-nationales> | Confirmé. Édition juillet 2026 |
| Fiscalité locale, REI (DGFiP) | Taux de taxe foncière | Commune | <https://www.data.gouv.fr/datasets/impots-locaux-fichier-de-recensement-des-elements-dimposition-a-la-fiscalite-directe-locale-rei-4> | Confirmé. REI 2025 |
| Météo-France | Températures, précipitations, ensoleillement par station | Station | <https://meteo.data.gouv.fr/> | Non vérifié : portail illisible ; Licence Ouverte 2.0 d'après des sources secondaires |

## Changements constatés par rapport à la première cartographie

Ces points diffèrent de ce qui avait été listé de mémoire, ou imposent une précaution dans le code.

| Source | Changement | Conséquence |
|---|---|---|
| BAN | L'API `api-adresse.data.gouv.fr` est dépréciée. La page officielle annonçait son arrêt pour fin janvier 2026 ; elle répondait encore le 16/11/2026 | Utiliser `https://data.geopf.fr/geocodage` dès le départ (50 requêtes/s, sans clé) |
| DPE | Le jeu courant s'appelle `dpe03existant`. L'ancien identifiant `dpe-v2-logements-existants` renvoie une erreur 404 | Beaucoup de tutoriels et de code existants pointent vers l'ancien identifiant |
| IGN | Les fiches produit de `geoservices.ign.fr` redirigent vers `cartes.gouv.fr` | Mettre à jour les liens BD TOPO, LiDAR HD, IRIS et la documentation du géocodage |
| Sitadel | L'ancien jeu data.gouv.fr est archivé ; la diffusion passe par le catalogue DiDo du SDES depuis septembre 2023 | Passer par le nouveau jeu « Liste des permis de construire et autres autorisations d'urbanisme » |
| RNB | L'ancienne page de documentation de l'API renvoie 404 ; la documentation est sur GitBook | L'API reste en version « alpha » : prévoir qu'elle change |
| BDNB | La documentation de l'API à `api.bdnb.io/v1/bdnb/docs` renvoie 404 | Passer par <https://bdnb.io/services/services_api/> |
| DVF géolocalisées | Nouveau géocodage depuis la livraison d'octobre 2026 | Les coordonnées peuvent différer des livraisons précédentes |
| Registre des copropriétés | Mise à jour quotidienne annoncée depuis avril 2026, mais le dernier fichier sur data.gouv.fr reste celui du 3e trimestre 2025 ; le dictionnaire décale ses libellés d'une ligne | Lire les noms de colonnes dans le fichier, pas dans le dictionnaire |
| RPLS | Le détail au logement est en open data, avec adresse, surface et DPE | Source plus riche que prévu pour le parc social |
| BPE | Depuis la BPE 2023, le fichier géolocalisé contient les noms et adresses des équipements ; la BPE 2022 n'existe pas | Série annuelle avec un trou en 2022 |
| IPS | Rupture de série à la rentrée 2022 | Ne pas comparer les valeurs avant et après 2022 |
| Bruit | Pas de jeu national unique | Agréger les jeux départementaux, ou écarter ce thème au début |

## Jointures vérifiées

Pour 12 sources centrales, les colonnes de jointure ont été lues le 16 novembre 2026 dans le schéma publié ou dans les premières lignes du fichier. Le détail, colonne par colonne, est dans [`research/data/sources.yaml`](../data/sources.yaml).

| Source | Adresse | Parcelle | Bâtiment (RNB) | Copropriété | IRIS | Lu dans |
|---|---|---|---|---|---|---|
| BAN | `id` | `cad_parcelles` | | | | Fichier CSV du département 90 |
| Cadastre | | `id` | | | | Fichier GeoJSON d'une commune |
| RNB | `addresses[].id` | | `rnb_id` | | | Réponse de l'API |
| BDNB | `cle_interop_adr` | `parcelle_id` | `rnb_id` | `numero_immat` | `code_iris` | API Open, millésime 2026-02.b |
| BD TOPO | | | `identifiants_rnb` | | | Schéma WFS de la Géoplateforme |
| DPE existants et neufs | `identifiant_ban` | | `id_rnb` | `numero_immatriculation_copropriete` | | Schéma de l'API ADEME |
| DVF géolocalisées | texte | `id_parcelle` | | | | Fichier CSV 2025 du département 90 |
| Sitadel | texte | section et numéro, à assembler | | | | Fichier CSV des permis de démolir |
| Registre des copropriétés | texte | `reference_cadastrale_1` | | `numero_d_immatriculation` | | Fichier CSV du 3e trimestre 2025 |
| RPLS | texte | | | | `PLG_IRIS2024_CODE` | Fichier CSV |
| Enedis par adresse | texte | | | | `code_iris` | Schéma de l'API Enedis |

« Texte » signifie que la source ne porte qu'une adresse en clair : il faut la géocoder avant de la croiser, ce qui est moins fiable qu'un identifiant.

Ce que la vérification a changé :

- **Une septième clé, la copropriété.** Les DPE portent le numéro d'immatriculation de copropriété, ce qui les relie directement au registre des copropriétés et à la BDNB.
- **Les DPE et la BD TOPO portent bien l'identifiant RNB.** C'était le principal doute ; le croisement DPE–bâtiment peut se faire sans géocodage.
- **Le RNB renvoie vers la BDNB et la BD TOPO** par ses identifiants externes, mais sa réponse d'API ne contient pas de parcelle : cette jointure supposée a été retirée.
- **Le RPLS porte le code IRIS et des coordonnées**, en plus de l'adresse.
- **La BDNB intègre bien huit des neuf sources annoncées** : DPE, DVF, BD TOPO, BAN, cadastre, RNB, copropriétés et consommations d'énergie. Le lien avec Géorisques n'a pas été retrouvé dans l'API Open.
- **Enedis a déménagé** vers `opendata.enedis.fr` ; l'ancienne adresse `data.enedis.fr` ne sert plus le jeu.

Restent non vérifiées les jointures des 23 autres sources, dont le DVF brut, DVF+, les DPE d'avant 2021 et la base ARCEP. Pour Sitadel, seul le fichier des permis de démolir a été lu ; les trois autres fichiers sont supposés avoir les mêmes colonnes.

## Ce que ces données permettent

- **Fiche par habitation.** Sa richesse dépend du bien : elle est complète s'il existe un DPE récent ou une vente dans DVF. Sinon, on ne dispose que de l'enveloppe du bâtiment et de son environnement.
- **Statistiques de quartier.** C'est le cas le plus solide : toutes les sources s'agrègent à l'IRIS ou à la commune.
- **Calcul de DPE.** La méthode 3CL-DPE 2021 est publique. Le moteur open source [Open3CL](https://github.com/Open3CL/engine) l'implémente en Node.js, sous licence MIT ; il est actif (version 1.11.6 du 12 novembre 2026). On peut aussi entraîner un modèle qui prédit l'étiquette des logements sans DPE à partir des 16 millions de DPE publiés.
- **Estimation de prix.** DVF croisé avec les caractéristiques de la BDNB, les DPE et le contexte de quartier fournit un jeu d'entraînement exploitable.

## Limites

- **L'intérieur des logements est mal connu.** Les Fichiers fonciers, la source la plus riche, sont réservés aux acteurs publics. Seule une partie est reprise dans la BDNB.
- **Les DPE ne couvrent qu'une partie du parc**, biaisée vers les biens vendus ou loués depuis juillet 2021. Les 10,7 millions de DPE antérieurs utilisent une autre méthode.
- **DVF a des trous** : pas d'Alsace, de Moselle ni de Mayotte, et aucune information sur l'état du bien.
- **Les consommations réelles ne descendent pas à la maison individuelle** : le seuil de diffusion est de 10 logements par adresse.
- **Données personnelles.** Pour une maison individuelle, une fiche à l'adresse est proche d'une donnée personnelle. La page DVF rappelle l'article R112 A-3 du Livre des procédures fiscales : la réutilisation ne doit permettre ni la réidentification des personnes, ni l'indexation par les moteurs de recherche externes. Ce point contraint la conception des pages publiques du site.
- **Le terrain n'est pas vierge.** Des services existants croisent déjà une partie de ces données. L'intérêt du projet tient à l'ouverture : un atlas documenté, des données et des modèles réutilisables.

## Ce qui reste à vérifier

| Source | Ce qui manque | Comment le lever |
|---|---|---|
| Géorisques | Licence des données (API, GASPAR, zones d'argiles) | Lire les conditions d'utilisation sur <https://www.georisques.gouv.fr/doc-api> |
| Météo-France | Jeux disponibles, formats, API | Ouvrir <https://meteo.data.gouv.fr/> dans un navigateur |
| GRDF | Liste des jeux, dates, licences | Parcourir le catalogue <https://opendata.grdf.fr/> |
| API Carto (cadastre et urbanisme) | Points d'accès, limites, licence | Lire la documentation interactive dans un navigateur |
| LiDAR HD | Couverture réelle du territoire | Consulter la carte d'avancement de l'IGN |
| Filosofi | Fiche INSEE du millésime 2021 | Chercher sur insee.fr |
| DVF géolocalisées | Le dossier `files.data.gouv.fr/geo-dvf/latest/csv/` ne listait que 2021 à 2025 | Vérifier où se trouve le fichier 2026 annoncé par la fiche |
| IPS des écoles, ARCEP | Pages des jeux non ouvertes directement | Ouvrir chaque fiche et relever date et licence |

## Prochaines étapes proposées

1. Lever les points de la section précédente, en commençant par Géorisques, qui porte tout le thème des risques.
2. Choisir un département pilote et télécharger la BDNB, DVF géolocalisées et les DPE correspondants.
3. Valider les jointures entre adresse BAN, parcelle, identifiant RNB et IRIS sur ce département.
4. Construire une première fiche habitation et une carte de quartier à partir de ce socle.

## Sources consultées

Pages ouvertes le 16 novembre 2026, en plus des liens des tableaux :

- BAN, documentation de l'API : <https://adresse.data.gouv.fr/outils/api-doc/adresse>
- Géoplateforme, guide du géocodage : <https://cartes.gouv.fr/aide/fr/guides-utilisateur/utiliser-les-services-de-la-geoplateforme/geocodage/>
- RNB, documentation : <https://rnb-fr.gitbook.io/documentation>
- ADEME, métadonnées du jeu DPE : <https://data.ademe.fr/data-fair/api/v1/datasets/dpe03existant>
- Open3CL, versions publiées : <https://github.com/Open3CL/engine/releases>
- Sitadel, méthodologie (trouvée par recherche) : <https://www.statistiques.developpement-durable.gouv.fr/la-base-de-donnees-sitadel-methodologie>
- Météo-France, annonce du portail (trouvée par recherche) : <https://www.data.gouv.fr/posts/lancement-de-meteo-data-gouv-fr>
- ARCEP, documentation technique (trouvée par recherche) : <https://www.arcep.fr/cartes-et-donnees/nos-cartes/ma-connexion-internet-documentation-technique.html>
- API de recherche de data.gouv.fr : <https://www.data.gouv.fr/api/1/datasets/>
