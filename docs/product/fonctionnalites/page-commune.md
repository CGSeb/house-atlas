# Page commune

Une commune a sa propre page, comme un quartier : j'y lis les prix de vente, les loyers, le parc de logements et le niveau de vie de toute la ville, je vois comment ses prix ont évolué, et je passe de là à chacun de ses quartiers.

## Accès

- La commune du fil d'Ariane de la [page quartier](page-quartier.md).
- Le nom de la commune dans le résumé de l'en-tête de la [fiche habitation](fiche-habitation.md), quand l'adresse a un quartier connu.
- Le lien « Ouvrir la fiche de la commune » du panneau « Commune sélectionnée » de la [carte](communes.md).
- Le bouton « Voir la fiche de la commune » du bloc Quartier de la [fiche habitation](fiche-habitation.md), quand le quartier de l'adresse est une commune que l'Insee ne découpe pas en quartiers.
- Son lien partagé : l'adresse de la page porte le code Insee de la commune.

## Ce qu'est une commune ici

Une commune du territoire chargé est la réunion de ses quartiers : son contour est celui de l'ensemble de ses quartiers, et ses chiffres comptent chaque bâtiment, chaque DPE et chaque vente de ses quartiers une seule fois. Une commune que l'Insee ne découpe pas en quartiers, comme Pechbusque, n'en a qu'un, qui porte sur toute la commune.

## En-tête

- Le titre est le nom de la commune. Dessous : « Commune · code Insee 31044 · 8 quartiers » (« 1 quartier » au singulier).
- Pour une commune non découpée, cette ligne devient « Pechbusque n'est pas découpée en quartiers : sa fiche de quartier porte sur toute la commune. », et un bouton « Voir la fiche du quartier » ouvre la page de ce quartier.
- Quatre tuiles :

| Tuile                     | Ce qu'elle montre                                              | Sans donnée                             |
| ------------------------- | -------------------------------------------------------------- | --------------------------------------- |
| Maisons, prix médian      | le prix médian au m² sur la période, avec son nombre de ventes | « Données insuffisantes » sous 5 ventes |
| Appartements, prix médian | le prix médian au m² sur la période, avec son nombre de ventes | « Données insuffisantes » sous 5 ventes |
| Loyer maison              | le loyer estimé au m² d'une maison, charges comprises          | « Aucune estimation »                   |
| Bâtiments                 | le nombre de bâtiments de la commune                           |                                         |

- « Voir sur la carte » ouvre la carte inclinée à 50°, cadrée sur la commune : tout son contour est visible, la commune est sélectionnée et son contour tracé (voir [Communes](communes.md)). Le lien porte la sélection et la position de la carte. Si les contours des quartiers ne répondent pas, la carte s'ouvre sur la France avec la commune sélectionnée.
- « Copier le lien » copie l'adresse de la page et annonce « Lien copié ».
- À côté de l'en-tête sur desktop, dessous sur téléphone : une petite carte fixe sur le plan IGN, cadrée sur la commune. Son contour est mis en évidence, les contours de ses quartiers sont tracés finement à l'intérieur, et ceux des autres communes du territoire, plus discrètement. Le plan y a les mêmes couleurs que sur la [carte](carte.md) : sol vert, rues blanches, et un morceau du plan qui ne se charge pas montre le vert du sol.

## Blocs, dans l'ordre

1. **Prix de vente** : le graphique des prix médians au m² de la commune par année et leur détail, avec les règles de [Prix du quartier](prix-quartier.md) appliquées à la commune.
2. **Loyers de la commune** et **Énergie des logements**, côte à côte sur desktop, avec les mêmes contenus et sources que sur la [page quartier](page-quartier.md), calculés pour la commune.
3. **Logements de la commune**, sur toute la largeur, entre l'énergie et la liste des quartiers : les cinq répartitions du recensement et leurs règles sont celles du bloc « Logements du quartier » de la [page quartier](page-quartier.md), calculées pour la commune. Ses phrases disent « cette commune » ; une exception : le message du recensement absent, qui dit « Le recensement ne donne pas les logements de tous les quartiers de cette commune. » pour une commune découpée en quartiers, et « Le recensement ne donne pas les logements de cette commune. » pour une commune non découpée.
4. **Niveau de vie**, sur toute la largeur, entre les logements et la liste des quartiers : les tuiles et les règles du bloc « Niveau de vie » de la [page quartier](page-quartier.md), calculées pour la commune : sa médiane, sa moitié centrale quand l'Insee la publie, et le repère « France métropolitaine ». Rien ne qualifie un chiffre. Quand l'Insee ne publie rien, la phrase « L'Insee ne publie pas le niveau de vie de cette commune, par exemple parce que trop peu de ménages y vivent. » remplace les deux premiers chiffres, avec le seul repère France dessous (voir « Messages »). Le bloc se termine, dans tous les cas, par « Source : Insee, revenus des ménages 2021 (Filosofi). C'est la dernière année publiée par quartier. »
5. **Quartiers de <commune>** : chaque quartier par ordre alphabétique, avec un lien vers sa page et le prix médian au m² de ses appartements sur la période (« 3 610 €/m² »), ou « Données insuffisantes » sous 5 ventes. Ce bloc n'apparaît pas pour une commune non découpée.

## Règles

- La page ne montre que des agrégats : aucune vente individuelle, ni sa date ni son prix. Un prix médian repose toujours sur au moins 5 ventes.
- Le prix d'un quartier dans la liste est donné sans son nombre de ventes.
- La page n'est pas indexée par les moteurs de recherche.

## Messages

| Situation                                                                 | Ce qui s'affiche                                                                                                                                                                                               |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Code de commune inconnu ou mal formé                                      | « Commune introuvable », avec « Cette commune n'est pas dans le territoire chargé. Ouvrez-la depuis la fiche d'un de ses quartiers. »                                                                          |
| Le service ne répond pas                                                  | « Informations indisponibles pour le moment », et un lien pour revenir à la carte                                                                                                                              |
| Les prix ne répondent pas                                                 | « Les prix de cette commune sont indisponibles pour le moment. », « Indisponible pour le moment » dans les tuiles de prix et à la place du prix de chaque quartier                                             |
| Les loyers ne répondent pas                                               | « Les loyers de cette commune sont indisponibles pour le moment. »                                                                                                                                             |
| Les contours des quartiers ne répondent pas                               | Pas de petite carte                                                                                                                                                                                            |
| Le plan IGN ne répond pas, ou le navigateur ne sait pas dessiner de carte | La petite carte montre les contours seuls, sans fond de carte                                                                                                                                                  |
| Aucun DPE n'indique d'étiquette énergie, avec ou sans DPE                 | « Aucun DPE publié dans cette commune n'indique d'étiquette énergie. »                                                                                                                                         |
| Moins de 30 résidences principales dans la commune                        | « Données insuffisantes : moins de 30 résidences principales dans cette commune. »                                                                                                                             |
| Le recensement ne donne pas les logements de la commune                   | « Le recensement ne donne pas les logements de tous les quartiers de cette commune. » pour une commune découpée, « Le recensement ne donne pas les logements de cette commune. » pour une commune non découpée |
| Insee ne publie pas le niveau de vie de la commune                        | « L'Insee ne publie pas le niveau de vie de cette commune, par exemple parce que trop peu de ménages y vivent. », avec le seul repère France dessous                                                           |

## Limites

- Le niveau de vie ne compte pas les personnes en maison de retraite, en cité universitaire, en prison ou sans domicile.
- Pas de comparaison entre deux communes.
- Pas d'évolution des loyers : l'ANIL dit ses millésimes non comparables.
- Les arrondissements de Paris, Lyon et Marseille ne sont pas traités.
