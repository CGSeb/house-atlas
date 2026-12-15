# Quartiers

En dézoomant, je passe des bâtiments aux quartiers. Je clique sur un quartier et une fiche me permet de le situer : ses prix, ses loyers, son parc de logements, son âge et sa performance énergétique.

Un quartier est une zone IRIS de l'Insee : le découpage statistique des communes en zones d'environ 2 000 habitants. Une petite commune n'est pas découpée et forme un seul quartier.

## Vue quartier sur la carte

- Du zoom 10 jusqu'au zoom 14, la carte dessine les contours des quartiers du territoire couvert à la place des bâtiments.
- La liste « Quartiers visibles » donne chaque quartier à l'écran avec sa commune (« Centre Ancien – Balma »), sans limite de nombre. Elle forme un seul arrêt de tabulation et se parcourt avec les flèches, Début et Fin.
- Cliquer un quartier, ou le choisir dans la liste, le met en évidence et ouvre la fiche « Quartier sélectionné », sans changer de page. Le quartier choisi est marqué comme actuel dans la liste.
- La fiche se ferme avec « Fermer », ou en cliquant hors de tout quartier. Un seul panneau est ouvert à la fois : choisir un quartier ferme celui d'un bâtiment ou d'une adresse.
- Le quartier sélectionné est gardé dans l'adresse de la page : recharger ou partager le lien rouvre la même fiche.

## Fiche « Quartier sélectionné »

Dans l'ordre :

1. Le nom du quartier et sa commune.
2. Les [prix de vente](prix-quartier.md) du quartier.
3. Les [loyers](loyers-commune.md) de sa commune.
4. Le nombre de bâtiments du quartier, habités ou non.
5. La répartition des étiquettes DPE.
6. La répartition par période de construction : avant 1949, 1949 à 1974, 1975 à 2000, 2001 à 2012, 2013 et après. Ce sont les périodes des filtres de la carte.

Chaque répartition dit sur combien de DPE elle repose (« sur 417 DPE », « sur 260 DPE indiquant l'année »). Les barres répètent un tableau qui donne, pour chaque ligne, l'effectif et la part.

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
