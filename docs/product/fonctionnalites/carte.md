# Carte

La carte sert à situer une adresse, parcourir les bâtiments et comparer les quartiers. Elle occupe sa propre page, `/carte`, sous l'en-tête, et part de la France métropolitaine. On y arrive par le lien « Carte » de l'en-tête, par « Ouvrir la carte » sur l'[accueil](accueil.md) ou par « Voir sur la carte » sur une fiche. Un ancien lien vers l'accueil qui porte une position, un quartier, une commune ou un filtre ouvre la carte avec les mêmes paramètres.

## Navigation

- Le fond de carte est le plan de l'IGN. Des boutons permettent de zoomer, de dézoomer et de remettre le nord en haut.
- Le zoom et le centre de la carte sont gardés dans l'adresse de la page : recharger ou partager le lien rouvre la même vue.
- Selon le zoom, la carte montre les quartiers (voir [Quartiers](quartiers.md)) ou les bâtiments. Du zoom 8 au zoom 14, elle écrit aussi le nom des communes couvertes dans des étiquettes cliquables (voir [Communes](communes.md)).

## Mise en page

- Sur un écran d'au moins 720 pixels de large, un seul panneau de 400 pixels se tient à droite de la carte, sans la recouvrir : la carte prend le reste de la largeur. Il dit ce que je regarde, ou ce que j'ai choisi.
- Au clavier, on passe dans l'ordre de l'écran : l'en-tête, la carte, la barre de légende, puis le panneau.
- Sur un écran plus étroit (téléphone), le panneau devient une feuille posée en bas de l'écran, à trois hauteurs : réduite, à moitié de l'écran et plein écran (il reste une petite bande de carte en haut). Sa poignée, « Agrandir ou réduire le panneau », passe d'une hauteur à la suivante. La feuille s'ouvre réduite et monte à moitié quand on choisit un bâtiment, une adresse, un quartier ou une commune ; la carte, elle, ne bouge pas.
- Sur téléphone, la barre de légende passe en haut de la carte, les boutons de zoom sous elle, et les crédits des fonds de carte en haut à gauche, sous elle aussi, pour que la feuille ne les cache pas.

## Le panneau sans sélection

- En vue quartier, le panneau donne les « Communes visibles » (voir [Communes](communes.md)), puis les « Quartiers visibles » (voir [Quartiers](quartiers.md)).
- À partir du zoom 14, le panneau dit « Vous regardez » et nomme le quartier au centre de la carte, avec sa commune. Il invite à cliquer : « Cliquez un bâtiment pour voir son étiquette énergie et ouvrir sa fiche. » Il donne ensuite les prix médians au m² des maisons et des appartements du quartier, la barre de ses étiquettes énergie et le lien « Ouvrir la fiche du quartier », qui ouvre la [page du quartier](page-quartier.md).
- Ce quartier change à la fin de chaque déplacement de la carte. Quand le centre de la carte n'est dans aucun quartier couvert, le panneau dit « Hors du territoire pilote ». Tant que la carte n'a pas fini son premier dessin, il dit « Chargement de la carte… ».
- Si le service ne répond pas, le nom et la commune du quartier restent, avec « Les informations de ce quartier sont indisponibles pour le moment. ».

## Bâtiments

- À partir du zoom 14, la carte dessine chaque bâtiment du territoire couvert, coloré selon l'étiquette énergie de son dernier DPE publié, de A (vert) à G (rouge). Un bâtiment sans DPE publié est gris.
- Seuls comptent ici les DPE rattachés à un bâtiment : un DPE qui n'est connu que par son adresse apparaît sur la fiche de l'adresse, pas sur la carte.
- Cliquer un bâtiment le met en évidence et remplace le contenu du panneau par « Bâtiment sélectionné » :
  - en titre, sa première adresse et le nombre de ses autres adresses (« +3 adresses »), ou « Aucune adresse » ;
  - son étiquette énergie en grand (ou « Aucun DPE publié »), son année de construction (ou « Année inconnue ») et son identifiant national de bâtiment ;
  - un lien « Ouvrir la fiche » vers la [fiche](fiche-habitation.md) de son adresse choisie, sinon de sa première adresse. Un bâtiment sans adresse n'a pas de lien.
- « Fermer », ou un clic hors de tout bâtiment, rend au panneau son contenu sans sélection.
- Une seule sélection à la fois : choisir un bâtiment ou une adresse ferme la fiche d'un quartier, et inversement. Une adresse sans bâtiment s'ouvre de la même façon, dans « Adresse sélectionnée ».
- Si le service ne répond pas, le panneau dit que le bâtiment est indisponible et la carte reste utilisable.

## Légende et filtres

- La légende est une barre posée en bas de la carte, centrée sur sa largeur. Elle donne les étiquettes A à G, chacune sur sa couleur, et « Sans DPE publié » sur le gris.
- Chaque étiquette est un bouton qui masque ou rend ses bâtiments ; une étiquette masquée est barrée et pâlie.
- En vue quartier, la barre ajoute « Zoomez pour voir les bâtiments ».
- Le bouton « Filtres » de la barre ouvre les périodes de construction : « Avant 1949 », « 1949 à 1974 », « 1975 à 2000 », « 2001 à 2012 », « 2013 et après », « Année inconnue ». Ce sont les mêmes périodes que sur la fiche d'un quartier. La période vient de l'année indiquée dans le DPE. On y trouve aussi l'explication des couleurs, la source des DPE et « Tout afficher », qui retire tous les filtres.
- Un bâtiment masqué par un filtre n'est plus dessiné et ne peut plus être sélectionné d'un clic. Un bâtiment trouvé par la recherche s'affiche quand même.
- Les filtres actifs sont gardés dans l'adresse de la page et survivent au rechargement.
- Quand plus aucune étiquette ou plus aucune période n'est choisie, la carte dit « Aucun bâtiment affiché : choisissez au moins une étiquette et une période. ».

## Sélection au clavier

- À partir du zoom 16, quand des bâtiments sont dessinés, le panneau commence par un lien d'évitement, « Parcourir les bâtiments visibles au clavier », qui n'apparaît que lorsqu'il a le focus.
- Il ouvre dans le panneau la liste « Bâtiments visibles » : au plus 20 bâtiments dessinés, les plus proches du centre de la carte d'abord, et le focus va dans la liste. Chaque bâtiment y est nommé par sa première adresse complète puis son étiquette (« 14 Rue Floréal, 31130 Balma, étiquette énergie D »), ou par son identifiant national (« Bâtiment 1K3ZEF251TEQ, étiquette énergie D ») s'il n'a pas d'adresse, tant que son adresse se charge, ou si le service ne répond pas.
- La liste forme un seul arrêt de tabulation et se parcourt avec les flèches, Début et Fin. « Fermer la liste » rend le focus au lien d'évitement.
- Choisir un bâtiment ouvre « Bâtiment sélectionné », lui donne le focus et le met en évidence sur la carte. Le bâtiment sélectionné, au clavier ou d'un clic, est marqué comme actuel dans la liste.
- Fermer une sélection, avec « Fermer » ou Échap, revient au panneau d'avant et rend le focus à l'élément d'origine, ou à la carte si cet élément a quitté la page.

## Limites

- Aucune couche de ventes individuelles, ni de risques, ni de loyers sur la carte.
- Le fond de carte lui-même ne se parcourt pas au clavier : la liste des bâtiments visibles et celle des quartiers visibles en tiennent lieu.
- Pas de liste des bâtiments visibles à la souris, ni de recherche par critères dans le panneau, ni de largeur de panneau réglable.
- Sur téléphone, la carte ne se recentre pas quand la feuille cache le bâtiment choisi.
