# Quartiers

En appuyant sur « Les quartiers » ou en dézoomant, je passe des bâtiments aux quartiers. Je clique sur un quartier et le panneau de la carte me permet de le situer : ses prix, ses loyers, son parc de logements, son âge et sa performance énergétique.

Un quartier est une zone IRIS de l'Insee : le découpage statistique des communes en zones d'environ 2 000 habitants. Une petite commune n'est pas découpée et forme un seul quartier.

## Vue quartier sur la carte

- « Les quartiers » place la carte au zoom 12,5. La légende dit « Cliquez sur un quartier pour le découvrir. », ou « Prix médian des maisons au m², si disponible. » quand la case « Prix au m² » est cochée. « Les maisons » revient au zoom 16 sans fermer le quartier choisi.
- Du zoom 10 jusqu’au zoom 14, les quartiers n’ont qu’un contour encre au sol, à plat comme en vue inclinée : ni volume, ni remplissage visible, le plan de l’IGN, ses voies et ses noms restent visibles à travers eux. Une limite commune à deux quartiers forme un seul trait, sans dédoublement quand on incline, tourne ou zoome. Le quartier choisi a son contour épaissi sur le même tracé, sans le surélever ni blanchir son intérieur. Les limites entre voisins restent visibles.
- Chaque quartier porte son nom seul. Du zoom 10 au zoom 14 exclus, une case « Prix au m² », sous « Forcer la vue 2D » dans la colonne de commandes à droite, ajoute dessous le prix médian au m² de ses maisons, par exemple « 3 960 € » ; décochée au départ, elle est sans effet sur la caméra, la sélection, les filtres ni l’adresse, et son choix vaut pour toute la consultation de la carte, mais repart décochée à chaque ouverture ou rechargement. Avec moins de cinq ventes, pendant le chargement ou en cas de panne, seul le nom apparaît. Cliquer sur le nom ou le prix choisit le quartier.
- Quand deux noms de quartier se chevauchent, un seul reste visible, en priorité celui du quartier choisi. Les noms et les prix se décalent sous les étiquettes des communes pour leur laisser la place.
- Le panneau de la carte donne alors les « Quartiers visibles » : chaque quartier à l'écran, sans limite de nombre, avec sa commune, son nombre de bâtiments, une petite barre de ses étiquettes DPE (grise s'il n'a aucun DPE publié) et le prix médian au m² de ses maisons (« Maison, 3 960 € le m² ») quand il repose sur au moins 5 ventes ; sinon, aucun prix.
- Tant que ses chiffres se chargent, ou si le service ne répond pas, un quartier garde son nom et sa commune, sans chiffre et sans message.
- Sans quartier à l'écran, le panneau invite à zoomer sur le territoire pilote ; quand des communes sont listées au-dessus (voir [Communes](communes.md)), il dit « Zoomez pour voir les quartiers de ces communes. ».
- La liste forme un seul arrêt de tabulation et se parcourt avec les flèches, Début et Fin.
- Cliquer un quartier, ou le choisir dans la liste, le met en évidence et remplace le contenu du panneau par « Quartier sélectionné », sans changer de page. Choisi dans la liste, le panneau prend le focus. Le quartier choisi est marqué comme actuel dans la liste.
- « Fermer », ou un clic hors de tout quartier, rend au panneau sa liste et le focus à l'élément d'origine. Une seule sélection à la fois : choisir un quartier ferme celle d'un bâtiment, d'une adresse ou d'une [commune](communes.md).
- Le quartier sélectionné est gardé dans l'adresse de la page : recharger ou partager le lien rouvre la même fiche. Un lien qui porte à la fois un quartier et une commune ouvre le quartier.
- À partir du zoom 14, le panneau nomme le quartier au centre de la carte (« Vous regardez », voir [Carte](carte.md)).

## Panneau « Quartier sélectionné »

Dans l'ordre :

1. « Le quartier », puis son nom en titre, sa commune et son code IRIS.
2. Le prix médian au m² d'une maison en grand (« 3 960 € le m² »), puis « Prix médian de 65 ventes de maisons. Les appartements se vendent 3 380 € le m². ». Sans prix de maison, « Données insuffisantes » en grand et « Moins de 5 ventes de maisons sur la période. » ; sans prix d'appartement, « Données insuffisantes pour les appartements. ». Pendant le chargement, « … » ; si le service ne répond pas, « Indisponible pour le moment ».
3. Le loyer estimé au m² d'un appartement dans la commune, charges comprises (ou « Aucune estimation »), et le nombre de bâtiments du quartier, habités ou non.
4. La barre des étiquettes DPE, qui dit sur combien de DPE elle repose (« sur 512 DPE ») et donne, pour chaque étiquette, l'effectif et la part.
5. La source des prix, avec les années qu'ils couvrent (« Source : DVF (DGFiP), 2021-2025 ») ; sans les années tant que les prix ne sont pas là.
6. Le bouton « Ouvrir la fiche du quartier », qui ouvre la [page du quartier](page-quartier.md) : ses prix année par année, les loyers de sa commune, l'énergie et le profil de ses logements.

## Règles

- **Commune affichée** : la commune la plus fréquente parmi les adresses du quartier.
- **DPE d'un quartier** : un DPE compte dans le quartier où se trouve son bâtiment, sinon son adresse. Un DPE qui n'a ni l'un ni l'autre ne compte dans aucun quartier.
- **Tous les DPE comptent**, logements neufs compris, sans dédoublonnage : il n'existe pas d'identifiant de logement, et ne garder qu'un DPE par adresse effacerait les immeubles.
- **Nombre de bâtiments** : tous les bâtiments du référentiel national dont le centre est dans le quartier.

## Messages

| Situation                                                 | Ce qui s'affiche                                                     |
| --------------------------------------------------------- | -------------------------------------------------------------------- |
| Aucun DPE n'indique d'étiquette énergie, avec ou sans DPE | « Aucun DPE publié dans ce quartier n'indique d'étiquette énergie. » |
| Lien vers un quartier qui n'existe pas                    | « Quartier introuvable », distinct d'une panne du service            |
| Le service ne répond pas                                  | La fiche dit que le quartier est indisponible                        |

## Limites

- Les quartiers ne sont pas colorés selon un indicateur.
- Pas de comparaison entre communes, ni de risques ou de services à l'échelle du quartier.
