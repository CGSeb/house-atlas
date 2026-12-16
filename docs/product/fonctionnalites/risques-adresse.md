# Risques de l'adresse

Depuis la fiche d'une habitation, je sais à quels risques elle est exposée et ce que sa commune a déjà subi, en distinguant ce qui est connu à l'adresse de ce qui ne l'est qu'à la commune.

## Le bloc « Risques »

Le bloc se trouve sur la [fiche habitation](fiche-habitation.md). Ses parties suivent cet ordre. Chaque partie dit son échelle : « à l'adresse » pour les argiles, « de la commune » ou « pour la commune » pour tout le reste.

- Les argiles, la sismicité et le radon sont trois cartes : une icône, le libellé (« Argiles, à l'adresse », « Sismicité de la commune », « Potentiel radon de la commune »), la valeur en grand et son explication. La carte argiles prend la couleur d'alerte, avec une icône d'alerte, quand l'exposition est forte.
- Les risques recensés suivent en liste.
- Les plans de prévention et les arrêtés de catastrophe naturelle sont repliés sous « Plans de prévention et catastrophes naturelles (2 plans, 24 arrêtés) », qui compte les plans et tous les arrêtés ; un clic les déplie.

| Partie                  | Exemple                                                                                             | Explication affichée                                                                                                                                                              |
| ----------------------- | --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Argiles                 | « Exposition forte » (ou moyenne, faible)                                                           | « Un sol argileux gonfle quand il est humide et se rétracte quand il sèche, ce qui peut fissurer les maisons. »                                                                   |
| Sismicité               | « Zone 1 – très faible » (jusqu'à 5 – forte)                                                        | « La France est découpée en 5 zones de sismicité, qui fixent les règles de construction parasismique. »                                                                           |
| Radon                   | « 1 – faible » (jusqu'à 3 – significatif)                                                           | « Le radon est un gaz radioactif naturel qui sort du sol et peut s'accumuler dans les bâtiments. »                                                                                |
| Risques recensés        | « Inondation : par une crue à débordement lent de cours d'eau, par remontées de nappes naturelles » | —                                                                                                                                                                                 |
| Plans de prévention     | « PPR Hers-Mort aval – Inondation – approuvé le 09/11/2007 »                                        | « Un plan de prévention des risques (PPR) délimite les zones exposées et y fixe des règles de construction. »                                                                     |
| Catastrophes naturelles | « Sécheresse : 13 arrêtés, le dernier publié le 10/06/2023 »                                        | « Un arrêté de catastrophe naturelle reconnaît qu'un événement a causé des dégâts exceptionnels dans la commune ; il permet aux sinistrés d'être indemnisés par leur assurance. » |

## Règles

- **Argiles** : l'exposition est celle de la zone cartographiée par le BRGM qui contient l'adresse ; si plusieurs zones la contiennent, la plus forte.
- **Radon** : la classe 2 se lit « faible, avec des facteurs qui peuvent faciliter son arrivée dans les bâtiments ».
- **Risques recensés** : deux listes, « Risques naturels » et « Risques technologiques », une ligne par famille de risque. Une famille qui a des sous-types les donne après deux-points, en minuscules. Le séisme et le radon n'y figurent pas, puisqu'ils ont leur propre ligne. Les risques technologiques non classés s'affichent en dernier, « Autre risque ».
- **Plans de prévention** : une ligne par plan, avec son nom, ses risques et son état. Un plan en vigueur affiche « approuvé le <date> », ou « en vigueur » sans date d'approbation ; un plan prescrit affiche « en cours d'élaboration ». Un plan caduc n'est pas affiché. Les plans naturels passent avant les technologiques et miniers, chaque groupe du plus récent au plus ancien.
- **Catastrophes naturelles** : une ligne par type d'événement, avec le nombre d'arrêtés publiés depuis 1982 et la date du plus récent, de l'arrêté le plus récent au plus ancien. Un arrêté compte une fois par commune et par type.

## Avertissement et lien

- Le bloc précise : « Ces informations ne remplacent pas l'état des risques obligatoire lors d'une vente ou d'une location. »
- Il donne un lien « Voir le rapport Géorisques de cette adresse », qui s'ouvre dans un nouvel onglet sur georisques.gouv.fr, au point de l'adresse, et l'annonce par « (nouvel onglet) ».
- Source : « Géorisques (BRGM, ministère de la Transition écologique), données récupérées le <date> ».

## Messages

| Situation                                                      | Ce qui s'affiche                                                                                         |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Adresse hors de toute zone d'argiles                           | « Aucune zone d'exposition cartographiée à l'adresse »                                                   |
| Pas de zone de sismicité                                       | « Zone de sismicité non renseignée »                                                                     |
| Pas de potentiel radon                                         | « Potentiel radon non renseigné »                                                                        |
| Aucun risque naturel ou technologique recensé                  | « Aucun risque naturel recensé pour la commune », « Aucun risque technologique recensé pour la commune » |
| Aucun plan de prévention                                       | « Aucun plan de prévention des risques pour la commune »                                                 |
| Aucun arrêté de catastrophe naturelle                          | « Aucun arrêté de catastrophe naturelle publié pour la commune »                                         |
| Les risques ne répondent pas, mais le reste de la fiche répond | « Les risques de cette adresse sont indisponibles pour le moment. »                                      |

## Limites

- Pas de couche des risques sur la carte, ni de bloc risques sur la fiche quartier.
- Ni installations classées, ni sites Seveso, ni sols pollués proches, ni bruit.
- Pas de zonage réglementaire d'un plan de prévention à l'adresse (zone rouge ou bleue).
- Pas de liste détaillée des arrêtés.
- Le site ne produit pas d'état des risques réglementaire.
