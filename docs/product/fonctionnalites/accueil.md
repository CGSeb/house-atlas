# Accueil

En arrivant sur le site, je comprends ce qu'il fait et quel territoire il couvre, et je cherche une adresse sans avoir à manipuler une carte.

## Contenu

L'accueil montre, de haut en bas :

- la couverture du site : « Pilote : Balma et Pechbusque (Haute-Garonne) » ;
- le titre « Tout ce que les données publiques disent d'une adresse » ;
- les thèmes couverts : « Énergie, bâtiment, risques, services et prix du quartier, avec la source de chaque information. » ;
- le champ « Rechercher une adresse », en grand. Choisir une suggestion ouvre directement la [fiche de l'adresse](fiche-habitation.md) (voir [Recherche d'adresse](recherche-adresse.md)) ;
- quatre cartes qui présentent ce que contient une fiche : Énergie, Bâtiment, Risques, Prix et loyers ;
- le bloc « Explorer le territoire pilote », qui montre le plan IGN cadré sur le territoire pilote, sans contour de quartier (voir « La carte du territoire » plus bas), donne le nombre de ses quartiers, celui des bâtiments et celui des DPE (« 9 quartiers, 7 186 bâtiments et 4 108 DPE »), et mène à la [carte](carte.md) par « Ouvrir la carte » ;
- le [pied de page](interface-commune.md#pied-de-page) commun à toutes les pages.

Sur l'accueil, l'en-tête ne répète pas la recherche : il garde la marque et le lien « Carte ».

## Les chiffres du territoire

- Ils sont comptés à chaque visite, sur les données chargées : ils suivent le territoire couvert sans être écrits à la main.
- Une commune qui n'est pas découpée en quartiers compte pour un quartier (Pechbusque).
- Seuls comptent les DPE rattachés à une adresse ou à un bâtiment, les seuls qui apparaissent sur le site.
- Si le service ne répond pas, le bloc dit que les chiffres du territoire pilote sont indisponibles pour le moment, et « Ouvrir la carte » reste là.

## La carte du territoire

- Elle montre seulement le plan IGN, avec ses rues et ses noms de lieux, le même que la petite carte des pages quartier et commune. Aucun contour de quartier n'y est tracé. Le plan y a les mêmes couleurs que sur la [carte](carte.md) : sol vert, rues blanches, et un morceau du plan qui ne se charge pas montre le vert du sol.
- Elle est cadrée sur tout le territoire pilote, avec une marge, et reste fixe : on ne peut ni la déplacer, ni zoomer, ni cliquer dessus. « Ouvrir la carte » mène à la carte complète.
- Elle occupe la partie droite du bloc sur un grand écran, sur la hauteur du texte, et toute la largeur sous le texte sur téléphone.
- Le plan se charge après le reste de l'accueil : la recherche d'adresse ne l'attend pas.
- Si le plan IGN ne répond pas, ou si le navigateur ne sait pas dessiner de carte, la zone de la carte garde sa place et reste vide, sur son fond uni (le même que pendant le chargement du plan) : la page s'affiche normalement. Dans ce cas, les petites cartes des pages quartier et commune montrent le contour de leur zone seul, sur ce même fond.
- Les lecteurs d'écran annoncent l'image « Plan du territoire pilote », dès l'affichage du bloc, sans lire le plan qu'elle contient.
- Pendant le chargement des chiffres, s'ils sont indisponibles, ou si le territoire n'a aucun contour lisible pour cadrer le plan, le bloc ne montre pas de carte.

## Anciens liens vers la carte

La carte occupait l'accueil. Un ancien lien vers la carte reste valable : un lien vers l'accueil qui porte une position, un quartier ou un filtre ouvre la carte avec les mêmes paramètres.

## Téléphone

La page tient en une colonne, sans défilement horizontal.

## Limites

- L'accueil n'est pas indexé par les moteurs de recherche, comme les autres pages.
- Pas d'actualités ni de guides, pas d'exemples d'adresses à cliquer.
