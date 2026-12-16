# Quartiers

En dézoomant, je passe des bâtiments aux quartiers. Je clique sur un quartier et le panneau de la carte me permet de le situer : ses prix, ses loyers, son parc de logements, son âge et sa performance énergétique.

Un quartier est une zone IRIS de l'Insee : le découpage statistique des communes en zones d'environ 2 000 habitants. Une petite commune n'est pas découpée et forme un seul quartier.

## Vue quartier sur la carte

- Du zoom 10 jusqu'au zoom 14, la carte dessine les contours des quartiers du territoire couvert à la place des bâtiments.
- Le panneau de la carte donne alors les « Quartiers visibles » : chaque quartier à l'écran, sans limite de nombre, avec sa commune, son nombre de bâtiments, une petite barre de ses étiquettes DPE (grise s'il n'a aucun DPE publié) et le prix médian au m² de ses appartements quand le bloc « Prix » l'affiche ; sinon, aucun prix.
- Tant que ses chiffres se chargent, ou si le service ne répond pas, un quartier garde son nom et sa commune, sans chiffre et sans message.
- Sans quartier à l'écran, le panneau invite à zoomer sur le territoire pilote.
- La liste forme un seul arrêt de tabulation et se parcourt avec les flèches, Début et Fin.
- Cliquer un quartier, ou le choisir dans la liste, le met en évidence et remplace le contenu du panneau par « Quartier sélectionné », sans changer de page. Choisi dans la liste ou avec « Ouvrir la fiche du quartier », le panneau prend le focus. Le quartier choisi est marqué comme actuel dans la liste.
- « Fermer », ou un clic hors de tout quartier, rend au panneau sa liste et le focus à l'élément d'origine. Une seule sélection à la fois : choisir un quartier ferme celle d'un bâtiment ou d'une adresse.
- Le quartier sélectionné est gardé dans l'adresse de la page : recharger ou partager le lien rouvre la même fiche.
- À partir du zoom 14, le panneau nomme le quartier au centre de la carte (« Vous regardez », voir [Carte](carte.md)).

## Panneau « Quartier sélectionné »

Dans l'ordre :

1. Le nom du quartier, sa commune et son code IRIS.
2. Quatre chiffres : le prix médian au m² des maisons et celui des appartements (ou « Données insuffisantes »), le loyer estimé au m² d'un appartement dans la commune (ou « Aucune estimation »), et le nombre de bâtiments du quartier, habités ou non.
3. La barre des étiquettes DPE, qui dit sur combien de DPE elle repose (« sur 512 DPE ») et donne, pour chaque étiquette, l'effectif et la part.
4. Le bouton « Ouvrir la fiche du quartier ».

En attendant la page du quartier, « Ouvrir la fiche du quartier » déplie la fiche dans le panneau, sous la barre :

1. Les [prix de vente](prix-quartier.md) du quartier : nombre de ventes, période et détail par année.
2. Les [loyers](loyers-commune.md) de sa commune, maisons et appartements, avec leurs sources.
3. La répartition par période de construction : avant 1949, 1949 à 1974, 1975 à 2000, 2001 à 2012, 2013 et après. Ce sont les périodes des filtres de la carte. Elle dit sur combien de DPE elle repose (« sur 260 DPE indiquant l'année ») et ses barres répètent un tableau qui donne, pour chaque ligne, l'effectif et la part.
4. La ligne des sources.

## Règles

- **Commune affichée** : la commune la plus fréquente parmi les adresses du quartier.
- **DPE d'un quartier** : un DPE compte dans le quartier où se trouve son bâtiment, sinon son adresse. Un DPE qui n'a ni l'un ni l'autre ne compte dans aucun quartier.
- **Tous les DPE comptent**, logements neufs compris, sans dédoublonnage : il n'existe pas d'identifiant de logement, et ne garder qu'un DPE par adresse effacerait les immeubles.
- **Nombre de bâtiments** : tous les bâtiments du référentiel national dont le centre est dans le quartier.

## Messages

| Situation                              | Ce qui s'affiche                                                                                            |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Aucun DPE dans le quartier             | « Aucun DPE publié dans ce quartier : sa performance énergétique et l'âge de ses logements sont inconnus. » |
| Aucun DPE n'indique l'étiquette        | « Aucun DPE de ce quartier n'indique d'étiquette énergie. »                                                 |
| Aucun DPE n'indique l'année            | « Aucun DPE de ce quartier n'indique l'année de construction. »                                             |
| Lien vers un quartier qui n'existe pas | « Quartier introuvable », distinct d'une panne du service                                                   |
| Le service ne répond pas               | La fiche dit que le quartier est indisponible                                                               |

## Limites

- Les quartiers ne sont pas colorés selon un indicateur.
- Pas de comparaison entre communes, ni de risques ou de services à l'échelle du quartier.
