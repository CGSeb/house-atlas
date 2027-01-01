# Risques de l'adresse

Depuis la fiche d'une habitation, je sais d'un coup d'œil ce qui est connu à mon adresse et ce qui ne l'est que pour sa commune : les deux échelles sont séparées par leur place dans le dessin.

## Le bloc « Risques »

Le bloc se trouve sur la [fiche habitation](fiche-habitation.md), en dessin en coupe, comme les onglets Énergie, Rénovation, Copropriété et Services. Le dessin porte des pastilles numérotées qui identifient chaque élément : 1 pour Argiles, puis 2 Bruit routier et 3 Bruit ferroviaire, puis les risques recensés dans leur ordre, Radon, Sismicité ; sans risque recensé, la pastille 4 pose dans l'herbe de la moitié commune et correspond à « Risques recensés », valeur « Aucun ». Le dessin et ses pastilles sont masqués aux lecteurs d'écran, et aucun trait ne relie les pastilles aux légendes. Le dessin s'affiche aussi sans bâtiment rattaché.

Sous le dessin, une liste numérotée reprend ces numéros : chaque ligne porte le numéro, le nom et la valeur en entier ; la ligne choisie a un fond grisé et montre son explication, et toucher une pastille choisit la ligne du même numéro. Dès 960 px, la liste est groupée sous deux intitulés en vrai texte, « Ce qu'on sait à l'adresse » et « Ce qu'on sait pour la commune », qui coiffent deux colonnes égales du gabarit commun : les titres du bloc qui suit commencent sur les mêmes axes, une troisième colonne en dessous ne change pas les bords extérieurs, et sélectionner une ligne change la hauteur sans déplacer ces axes. Sur téléphone, les deux groupes s'empilent dans l'ordre actuel, adresse avant commune.

- **Argiles**, à l'adresse : la première légende, choisie à l'ouverture. Valeur : « Exposition forte », « Exposition moyenne », « Exposition faible » ou « Aucune zone cartographiée ». Des fissures apparaissent sur le dessin pour une exposition moyenne ou forte.
- **Bruit routier** puis **Bruit ferroviaire**, à l'adresse, après Argiles : la bande isophone de Lden 24 h qui contient le point de l'adresse pour cette infrastructure. Valeur : « X à Y dB » (par exemple « 65 à 70 dB »), « plus de 75 dB » pour la bande la plus haute du jeu, ou « Aucune zone cartographiée » hors zone. Le dessin ne gagne aucun autre élément : pas de fissure, pas d'onde, aucune couleur liée à la gravité.
- Dans le groupe de la commune, dans l'ordre : les **risques recensés**, naturels puis technologiques, au plus quatre ; **Radon** ; **Sismicité**.
- Aucune légende ne change de couleur selon la gravité.

| Légende                           | Valeur                                                                                             | Explication                                                                                                                                                                                                                                |
| --------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Argiles                           | « Exposition forte », « Exposition moyenne », « Exposition faible », « Aucune zone cartographiée » | « Un sol argileux gonfle quand il est humide et se rétracte quand il sèche, ce qui peut fissurer les maisons. » ; hors zone, la phrase « Aucune zone d'exposition cartographiée à l'adresse. » la précède.                                 |
| Bruit routier / Bruit ferroviaire | « X à Y dB », « plus de 75 dB » ou « Aucune zone cartographiée »                                   | « Le Lden est le niveau sonore moyen sur 24 h, pondéré A. Les cartes de bruit ne couvrent que les grandes infrastructures de transport : une adresse hors zone n'est pas pour autant silencieuse. »                                        |
| Risques recensés                  | le nom du risque, valeur « Risque recensé »                                                        | ses sous-types, séparés par des virgules, majuscule au premier seulement, puis « Risque recensé pour la commune. Cette source ne dit pas s'il concerne l'adresse. »                                                                        |
| Radon                             | « 1, faible », « 2, faible avec des facteurs aggravants », « 3, significatif », « Non renseigné »  | « Le radon est un gaz radioactif naturel qui sort du sol et peut s'accumuler dans les bâtiments. » ; pour la classe 2, la phrase « Potentiel faible, avec des facteurs qui peuvent faciliter son arrivée dans les bâtiments. » la précède. |
| Sismicité                         | « Zone 1, très faible » à « Zone 5, forte », « Non renseignée »                                    | « La France est découpée en 5 zones de sismicité, qui fixent les règles de construction parasismique. »                                                                                                                                    |
| Risques recensés (aucun risque)   | une seule légende, valeur « Aucun »                                                                | « Aucun risque naturel recensé pour la commune. Aucun risque technologique recensé pour la commune. »                                                                                                                                      |

## Sous le dessin

Sous le dessin, trois parties : sur grand écran trois colonnes, sous 960 px trois lignes qui se déplient, fermées à l'ouverture et indépendantes.

- **Ce qui ne tient pas dans le dessin** : une colonne « Autres risques recensés » au-delà de quatre risques, avec leurs sous-types ; sinon une colonne « Risques recensés », seulement quand une seule des deux listes est vide. La phrase de la liste vide vient en dernier (« Aucun risque technologique recensé pour la commune. »). Une partie vide montre sa phrase sans se déplier.
- **Catastrophes naturelles** : une colonne « 24 arrêtés de catastrophe naturelle à Balma depuis 1982 » (« 1 arrêté… »), la phrase qui explique un arrêté, puis les briques, une ligne par type dans l'ordre actuel, avec « le dernier en 2023 » (« en 1999 » pour un seul). Sans arrêté : « Catastrophes naturelles à Balma », puis « Aucun arrêté de catastrophe naturelle publié pour la commune ». Sur téléphone, la ligne se déplie sous « Catastrophes naturelles à Balma depuis 1982 », avec le nombre d'arrêtés.
- **Plans de prévention** : l'explication du PPR, puis les plans comme aujourd'hui (nom, risques, état), ou « Aucun plan de prévention des risques pour la commune ». Sur téléphone, la ligne se déplie sous « Plans de prévention », avec le nombre de plans.
- Dessous, dans les deux formats : l'avertissement « Ces informations ne remplacent pas l'état des risques obligatoire lors d'une vente ou d'une location. », le lien « Voir le rapport Géorisques de cette adresse (nouvel onglet) » et les sources « Géorisques » et « Cartes de bruit stratégiques — route et ferroviaire (Cerema) ».

Le nom de la commune des titres est celui du quartier de l'adresse, sinon celui qui suit le code postal dans son libellé ; sans nom, « dans la commune ».

## Règles

- **Argiles** : l'exposition est celle de la zone cartographiée par le BRGM qui contient l'adresse ; si plusieurs zones la contiennent, la plus forte.
- **Bruit routier / Bruit ferroviaire** : la bande est celle du jeu CBS 2022 (type A, Lden 24 h) qui contient le point de l'adresse pour cette infrastructure ; si plusieurs zones de la même infrastructure le contiennent, la bande la plus forte, comme l'Argiles. Route et ferroviaire sont indépendants : chaque légende ne montre que son infrastructure.
- **Risques recensés** : les deux listes, naturels puis technologiques, ne donnent au dessin que leurs quatre premiers ; le reste passe sous « Autres risques recensés ». Le séisme et le radon n'y figurent pas, puisqu'ils ont leur propre légende.
- **Plans de prévention** : une ligne par plan, avec son nom, ses risques et son état. Un plan en vigueur affiche « approuvé le <date> », ou « en vigueur » sans date d'approbation ; un plan prescrit affiche « en cours d'élaboration ». Un plan caduc n'est pas affiché. Les plans naturels passent avant les technologiques et miniers, chaque groupe du plus récent au plus ancien.
- **Catastrophes naturelles** : une ligne par type d'événement, avec le nombre d'arrêtés publiés depuis 1982 et la date du plus récent, de l'arrêté le plus récent au plus ancien. Un arrêté compte une fois par commune et par type.
- **Chargement et panne** : « Chargement des risques… » puis le dessin ; en cas d'erreur, « Les risques de cette adresse sont indisponibles pour le moment. », sans dessin.

## Limites

- Pas de couche des risques sur la carte, ni de bloc risques sur la fiche quartier.
- Ni installations classées, ni sites Seveso, ni sols pollués proches.
- Pas de zonage réglementaire d'un plan de prévention à l'adresse (zone rouge ou bleue).
- Pas de liste détaillée des arrêtés.
- Le site ne produit pas d'état des risques réglementaire.
