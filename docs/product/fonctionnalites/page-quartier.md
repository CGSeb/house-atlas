# Page quartier

Un quartier a sa propre page, que je peux partager comme celle d'une adresse : j'y lis ses prix, ses loyers, son parc de logements et son îlot de chaleur, et je vois comment les prix ont évolué année après année.

## Accès

- Le lien « Ouvrir la fiche du quartier » du panneau de la [carte](quartiers.md), dans « Quartier sélectionné » comme dans « Vous regardez ».
- Le nom du quartier dans le résumé de l'en-tête et le lien « Voir la fiche du quartier » du bloc Quartier de la [fiche habitation](fiche-habitation.md).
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
   - la barre des étiquettes énergie, qui dit sur combien de DPE elle repose, puis la répartition par période de construction (avant 1949, 1949 à 1974, 1975 à 2000, 2001 à 2012, 2013 et après), qui dit sur combien de DPE indiquant l'année elle repose. Les règles de comptage sont celles de [Quartiers](quartiers.md).
3. **Îlot de chaleur**, sur toute la largeur, présent pour tout quartier, quartier d'activités et commune non découpée compris :
   - sous le titre : « En ville, l'air est plus chaud qu'aux alentours : les bâtiments et les sols gardent la chaleur, et la végétation manque pour rafraîchir. » ;
   - pour un quartier étudié, une tuile « Écart maximal estimé » (« +6,5 °C », toujours avec une décimale et un signe +) et son niveau dessous, puis trois phrases : ce qu'est cet écart (l'écart de température de l'air avec une zone où l'effet de la ville est négligeable, au plus fort d'une année type de 2010-2020, un calcul et pas une mesure sur place), « Le chiffre vaut pour un grand quartier de l'Insee : des quartiers voisins peuvent avoir le même. » (« Le chiffre vaut pour toute la commune. » pour une commune non découpée), et l'échelle : « Les 1 955 grands quartiers étudiés en France vont de +4,5 à +10,1 °C. House Atlas dit l'écart moins marqué sous 6,5 °C et plus marqué à partir de 7,5 °C. » ;
   - les niveaux : « Moins marqué que dans la plupart des quartiers étudiés » sous 6,5 °C, « Dans la moyenne des quartiers étudiés » de 6,5 à moins de 7,5 °C, « Plus marqué que dans la plupart des quartiers étudiés » à partir de 7,5 °C. Aucun niveau n'a de couleur ni d'icône d'alerte ;
   - pour un quartier non étudié, un message remplace la tuile et les trois phrases (voir « Messages ») ;
   - la source, sans date : « Source : BDNB (CSTB), projet de recherche Sat4BDNB (2022-2024). »
4. **Autres quartiers de <commune>** : un lien vers la page de chaque autre quartier de la commune, par ordre alphabétique. Ce bloc n'apparaît pas pour une commune non découpée.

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
| Aucun DPE dans le quartier                                                | « Aucun DPE publié dans ce quartier : sa performance énergétique et l'âge de ses logements sont inconnus. »                                                                                                                |
| Quartier non étudié pour l'îlot de chaleur                                | « Ce quartier n'a pas été étudié : l'estimation ne couvre qu'une partie des villes de France. Cela ne veut pas dire qu'il n'y fait pas plus chaud. » ; « Cette commune n'a pas été étudiée » pour une commune non découpée |

## Limites

- Pas de comparaison entre deux quartiers.
- Pas d'évolution des loyers : l'ANIL dit ses millésimes non comparables.
