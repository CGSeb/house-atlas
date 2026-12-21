# Page quartier

Un quartier a sa propre page, que je peux partager comme celle d'une adresse : j'y lis ses prix, ses loyers, son parc de logements, son niveau de vie et son îlot de chaleur, et je vois comment les prix ont évolué année après année.

## Accès

- Le lien « Ouvrir la fiche du quartier » du panneau de la [carte](quartiers.md), dans « Quartier sélectionné » comme dans « Vous regardez ».
- Le nom du quartier dans le résumé de l'en-tête et le bouton « Voir le quartier <nom> » du bloc Quartier de la [fiche habitation](fiche-habitation.md).
- Les autres quartiers de la même commune, en bas de la page.
- Son lien partagé : l'adresse de la page porte le code IRIS du quartier.

## En-tête

- Un fil d'Ariane : la commune, qui ouvre la [page de la commune](page-commune.md), puis le quartier.
- Le titre est le nom du quartier. Dessous : « Quartier de Balma · IRIS 310440102 ». Pour une commune que l'Insee ne découpe pas en quartiers : « Pechbusque n'est pas découpée en quartiers : la fiche porte sur toute la commune. »
- Un quartier d'activités ajoute « Ce quartier est une zone d'activités : il accueille surtout des entreprises et compte peu d'habitants. » ; un quartier divers, « Ce quartier est une grande zone peu habitée (parc, bois, zone portuaire…). »
- Quatre tuiles :

| Tuile                     | Ce qu'elle montre                                              | Sans donnée                             |
| ------------------------- | -------------------------------------------------------------- | --------------------------------------- |
| Maisons, prix médian      | le prix médian au m² sur la période, avec son nombre de ventes | « Données insuffisantes » sous 5 ventes |
| Appartements, prix médian | le prix médian au m² sur la période, avec son nombre de ventes | « Données insuffisantes » sous 5 ventes |
| Loyer maison (commune)    | le loyer estimé au m² d'une maison dans la commune             | « Aucune estimation »                   |
| Bâtiments                 | le nombre de bâtiments du quartier                             |                                         |

- Deux boutons : « Voir sur la carte » ouvre la carte inclinée à 50°, cadrée sur ce quartier, sélectionné et son contour mis en évidence (si les contours des quartiers ne répondent pas, la carte s'ouvre sur la France avec le quartier sélectionné) ; « Copier le lien » copie l'adresse de la page et annonce « Lien copié ».
- À côté de l'en-tête sur desktop, dessous sur téléphone : une petite carte fixe sur le plan IGN, cadrée sur le quartier, dont le contour est mis en évidence parmi ceux des quartiers voisins, tracés plus discrètement. Le plan y a les mêmes couleurs que sur la [carte](carte.md) : sol vert, rues blanches, et un morceau du plan qui ne se charge pas montre le vert du sol.

## Blocs, dans l'ordre

1. **Prix de vente** : le graphique des prix médians au m² par année et leur détail, avec les règles de [Prix du quartier](prix-quartier.md).
2. **Loyers de la commune** et **Énergie des logements**, côte à côte sur desktop :
   - les [loyers](loyers-commune.md) de la commune, appartement puis maison, avec leur fourchette, leur fiabilité et leur source ;
   - la barre des étiquettes énergie, qui dit sur combien de DPE elle repose. Les règles de comptage sont celles de [Quartiers](quartiers.md). Quand aucun DPE publié n'indique d'étiquette énergie, un seul message la remplace (voir « Messages »).
3. **Logements du quartier**, sur toute la largeur, entre l'énergie et l'îlot de chaleur ; le titre porte « Logements de la commune » pour une commune que l'Insee ne découpe pas en quartiers. Les chiffres viennent du recensement de la population 2023 :
   - sous le titre, pour des données disponibles, la phrase « Environ 1 614 logements, dont 1 431 résidences principales, c'est-à-dire habitées toute l'année. », avec une espace entre les milliers ; quand l'Insee juge l'estimation moins précise dans ce quartier, la phrase « Estimation moins précise dans ce quartier : l'Insee conseille de lire ces chiffres avec prudence. » la suit, sans couleur ni icône d'alerte ;
   - cinq répartitions en barres, dans l'ordre, avec leur total et leurs parts arrondies à l'unité (« < 1 % » pour une part non nulle arrondie à zéro), et les nombres à partir de 1 000 avec une espace entre les milliers : **Type de logement** (sur les logements : Maisons, Appartements, Autres), **Utilisation** (sur les logements : Résidences principales, Résidences secondaires ou occasionnelles, Logements vacants), **Occupation** (sur les résidences principales : Propriétaires, Locataires du privé, non meublé, Locataires HLM, non meublé, Locataires en meublé, Logés gratuitement), **Nombre de pièces** (sur les résidences principales : 1 pièce, 2 pièces, 3 pièces, 4 pièces, 5 pièces ou plus) et **Période de construction** (sur les résidences principales construites avant 2021 : Avant 1919, 1919 à 1945, 1946 à 1970, 1971 à 1990, 1991 à 2005, 2006 à 2020) ;
   - chaque répartition montre son libellé et son nombre sur une ligne, et sa barre dessous, sur toute la largeur, à toutes les tailles d'écran ; deux répartitions par rangée à partir de 960 px, une seule en dessous. Une ligne à zéro reste, « 0 (0 %) », sauf « Autres », omise à zéro ; la somme des lignes d'une répartition peut s'écarter de quelques unités du nombre de la phrase du haut, les chiffres étant arrondis ;
   - une période de construction dont toutes les lignes sont à zéro garde son titre, suivi de « Aucune résidence principale construite avant 2021. » ;
   - à la place des cinq répartitions, « Données insuffisantes : moins de 30 résidences principales dans ce quartier. » quand le recensement en compte moins de 30, et « Le recensement ne donne pas les logements de ce quartier. » quand il ne les donne pas ;
   - le bloc se termine, dans tous les cas, par « Source : Insee, recensement de la population 2023. Les chiffres sont des estimations arrondies. »
4. **Niveau de vie**, sur toute la largeur, juste après les logements : sous le titre, la phrase « Le niveau de vie est le revenu d'un ménage après impôts et aides, ramené à une personne seule pour comparer des ménages de tailles différentes. », puis ses chiffres clés, dans des tuiles sur une colonne sous 480 px, deux de 480 à 959 px et quatre à partir de 960 px, dans l'ordre :
   - « Niveau de vie médian » (« 25 980 », unité « € par an », contexte « La moitié des habitants a plus, l'autre moitié a moins. ») et « Moitié centrale des habitants » (« 19 500 à 33 070 », unité « € par an », contexte « Un quart des habitants a moins, un quart a plus. »), quand l'Insee publie la médiane du quartier ; la fourchette peut passer à la ligne, jamais au milieu d'un nombre ;
   - le nom de la commune (« Balma », ou « Commune 31044 » si son nom manque) avec sa médiane (« 28 580 », unité « € par an », contexte « Médiane de la commune. »), seulement sur la page d'un quartier d'une commune découpée et seulement quand cette médiane est publiée ;
   - « France métropolitaine » (« 23 080 », unité « € par an », contexte « Médiane nationale. ») ;
   - quand l'Insee ne publie rien, la phrase « L'Insee ne publie pas le niveau de vie de ce quartier, par exemple parce que trop peu de ménages y vivent. » remplace les deux premiers chiffres, et les repères qui restent s'affichent dessous ; aucun mot ni aucune couleur ne qualifie un chiffre ;
   - le bloc se termine, dans tous les cas, par « Source : Insee, revenus des ménages 2021 (Filosofi). C'est la dernière année publiée par quartier. »
5. **Îlot de chaleur**, sur toute la largeur, présent pour tout quartier, quartier d'activités et commune non découpée compris :
   - sous le titre : « En ville, l'air est plus chaud qu'aux alentours : les bâtiments et les sols gardent la chaleur, et la végétation manque pour rafraîchir. » ;
   - pour un quartier étudié, une tuile « Écart maximal estimé » (« +6,5 °C », toujours avec une décimale et un signe +) et son niveau dessous, puis trois phrases : ce qu'est cet écart (l'écart de température de l'air avec une zone où l'effet de la ville est négligeable, au plus fort d'une année type de 2010-2020, un calcul et pas une mesure sur place), « Le chiffre vaut pour un grand quartier de l'Insee : des quartiers voisins peuvent avoir le même. » (« Le chiffre vaut pour toute la commune. » pour une commune non découpée), et l'échelle : « Les 1 955 grands quartiers étudiés en France vont de +4,5 à +10,1 °C. House Atlas dit l'écart moins marqué sous 6,5 °C et plus marqué à partir de 7,5 °C. » ;
   - les niveaux : « Moins marqué que dans la plupart des quartiers étudiés » sous 6,5 °C, « Dans la moyenne des quartiers étudiés » de 6,5 à moins de 7,5 °C, « Plus marqué que dans la plupart des quartiers étudiés » à partir de 7,5 °C. Aucun niveau n'a de couleur ni d'icône d'alerte ;
   - pour un quartier non étudié, un message remplace la tuile et les trois phrases (voir « Messages ») ;
   - la source, sans date : « Source : BDNB (CSTB), projet de recherche Sat4BDNB (2022-2024). »
6. **Autres quartiers de <commune>** : un lien vers la page de chaque autre quartier de la commune, par ordre alphabétique. Ce bloc n'apparaît pas pour une commune non découpée.

## Règles

- La page ne montre que des agrégats : aucune vente individuelle, ni sa date ni son prix. Un prix médian repose toujours sur au moins 5 ventes.
- La page n'est pas indexée par les moteurs de recherche.

## Messages

| Situation                                                                 | Ce qui s'affiche                                                                                                                                                                                                           |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Code de quartier inconnu                                                  | « Quartier introuvable »                                                                                                                                                                                                   |
| Le service ne répond pas                                                  | « Informations indisponibles pour le moment », et un lien pour revenir à la carte                                                                                                                                          |
| Les prix ne répondent pas                                                 | « Les prix de ce quartier sont indisponibles pour le moment. », et « Indisponible pour le moment » dans les tuiles de prix                                                                                                 |
| Les loyers ne répondent pas                                               | « Les loyers de cette commune sont indisponibles pour le moment. »                                                                                                                                                         |
| Les contours des quartiers ne répondent pas                               | Pas de petite carte, et « Les autres quartiers de Balma sont indisponibles pour le moment. »                                                                                                                               |
| Le plan IGN ne répond pas, ou le navigateur ne sait pas dessiner de carte | La petite carte montre les contours seuls, sans fond de carte                                                                                                                                                              |
| Aucun DPE n'indique d'étiquette énergie, avec ou sans DPE                 | « Aucun DPE publié dans ce quartier n'indique d'étiquette énergie. », ou « dans cette commune » pour une commune non découpée                                                                                              |
| Moins de 30 résidences principales dans le quartier                       | « Données insuffisantes : moins de 30 résidences principales dans ce quartier. », ou « dans cette commune » pour une commune non découpée                                                                                  |
| Le recensement ne donne pas les logements du quartier                     | « Le recensement ne donne pas les logements de ce quartier. », ou « de cette commune » pour une commune non découpée                                                                                                       |
| Insee ne publie pas le niveau de vie du quartier                          | « L'Insee ne publie pas le niveau de vie de ce quartier, par exemple parce que trop peu de ménages y vivent. », ou « de cette commune » pour une commune non découpée ; les repères qui restent s'affichent dessous        |
| Quartier non étudié pour l'îlot de chaleur                                | « Ce quartier n'a pas été étudié : l'estimation ne couvre qu'une partie des villes de France. Cela ne veut pas dire qu'il n'y fait pas plus chaud. » ; « Cette commune n'a pas été étudiée » pour une commune non découpée |

## Limites

- Le niveau de vie ne compte pas les personnes en maison de retraite, en cité universitaire, en prison ou sans domicile.
- Pas de comparaison entre deux quartiers.
- Pas d'évolution des loyers : l'ANIL dit ses millésimes non comparables.
