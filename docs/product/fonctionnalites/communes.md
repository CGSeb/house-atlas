# Communes

Sur la carte, je clique sur le nom d'une ville : son contour s'affiche, autour de tous ses quartiers, et le panneau me donne ses prix, ses loyers et son parc de logements, avec un lien vers sa [page](page-commune.md).

Une commune du territoire couvert est la réunion de ses quartiers : son contour est celui de l'ensemble de ses quartiers. Seules les communes du territoire couvert ont une étiquette ; les noms de villes du plan IGN restent de simples noms, sans clic.

## Vue commune sur la carte

- Du zoom 8 jusqu'au zoom 14, la carte écrit le nom de chaque commune couverte dans une étiquette cliquable : une pastille blanche, au bord et au texte encre, en gras, comme le contour de la commune. Du zoom 10 jusqu’au zoom 14, les quartiers ne sont qu’un contour au sol et ne recouvrent ni le plan ni ses noms. Le nom d’un quartier se décalent sous la pastille s’il risque de la recouvrir, comme son prix quand la case « Prix au m² » est cochée (voir [Quartiers](quartiers.md)). La pastille de la commune sélectionnée est pleine, encre, au texte blanc en très gras, entourée d'un anneau blanc. Au survol, le curseur devient une main.
- « Les maisons » et « Les quartiers » gardent la commune choisie dans le panneau, même quand son nom disparaît de la carte.
- Au zoom 14 et au-delà, les étiquettes ne sont plus dessinées.
- Quand deux étiquettes se recouvrent, l'une est masquée, comme tout nom de la carte ; nos étiquettes passent avant les noms du plan IGN. Une étiquette masquée n'est ni cliquable ni listée.
- Cliquer une étiquette sélectionne la commune : son contour est tracé d'un trait épais, sans remplissage, et le contenu du panneau devient « Commune sélectionnée ». Le clic sur l'étiquette l'emporte sur le quartier qui est dessous, et la carte ne bouge pas.
- Comme celui d'un quartier, le contour n'est dessiné que du zoom 8 jusqu'au zoom 14 ; la sélection, elle, reste dans le panneau.
- La commune sélectionnée est gardée dans l'adresse de la page : recharger ou partager le lien rouvre la même sélection. Choisir une commune retire le quartier de l'adresse, et inversement ; un lien qui porte à la fois un quartier et une commune ouvre le quartier, plus précis. Un code de commune mal formé est ignoré, sans message.
- Une seule sélection à la fois : choisir une commune ferme celle d'un quartier, d'un bâtiment ou d'une adresse, et inversement.
- « Fermer », ou un clic hors de toute étiquette et de tout quartier, rend au panneau son contenu sans sélection et le focus à l'élément d'origine.

## Liste « Communes visibles »

- Du zoom 8 jusqu'au zoom 14, le panneau donne la liste « Communes visibles », au-dessus de « Quartiers visibles » : chaque commune dont l'étiquette est dessinée à l'écran, nommée seule, par ordre alphabétique, avec l'invite « Cliquez une commune sur la carte ou dans la liste. ».
- Sans commune à l'écran, la liste n'apparaît pas.
- La liste forme un seul arrêt de tabulation et se parcourt avec les flèches, Début et Fin. Choisir une commune la sélectionne et donne le focus au panneau ; la commune choisie y est marquée comme actuelle.
- Quand des communes sont listées et qu'aucun quartier n'est dessiné (du zoom 8 au zoom 10), « Quartiers visibles » dit « Zoomez pour voir les quartiers de ces communes. ».

## Panneau « Commune sélectionnée »

Dans l'ordre :

1. Le nom de la commune et « Commune · code Insee 31044 ».
2. Quatre chiffres : le prix médian au m² des maisons et celui des appartements (ou « Données insuffisantes »), le loyer estimé au m² d'un appartement (ou « Aucune estimation »), et le nombre de bâtiments de la commune.
3. Le nombre de ses quartiers (« 8 quartiers », « 1 quartier »), ou « Non découpée en quartiers » pour une commune que l'Insee ne découpe pas.
4. La barre des étiquettes DPE, qui dit sur combien de DPE elle repose (« sur 4 812 DPE ») et donne, pour chaque étiquette, l'effectif et la part.
5. Le lien « Ouvrir la fiche de la commune », qui ouvre la [page de la commune](page-commune.md).

Les chiffres suivent les règles de la [page commune](page-commune.md) : chaque bâtiment, DPE et vente de ses quartiers compte une seule fois.

## Messages

| Situation                                                 | Ce qui s'affiche                                                                                                                                                            |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| La commune se charge                                      | « Chargement de la commune… »                                                                                                                                               |
| Lien vers une commune qui n'existe pas                    | « Commune introuvable », distinct d'une panne du service                                                                                                                    |
| Le service ne répond pas                                  | « Les informations de cette commune sont indisponibles pour le moment. », sous le nom de l'étiquette choisie, ou « Commune 31044 » pour un lien ; la carte reste utilisable |
| Aucun DPE n'indique d'étiquette énergie, avec ou sans DPE | « Aucun DPE publié dans cette commune n'indique d'étiquette énergie. »                                                                                                      |

## Limites

- Les communes ne sont pas colorées selon un indicateur.
- Les noms de villes du plan IGN, et les communes hors du territoire couvert, ne sont pas cliquables.
- La carte ne dessine pas les communes seules, sans leurs quartiers.
