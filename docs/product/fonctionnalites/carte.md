# Carte

La carte sert à situer une adresse, parcourir les bâtiments et comparer les quartiers. Elle occupe sa propre page, `/carte`, sous l'en-tête, et part de la France métropolitaine. On y arrive par le lien « Carte » de l'en-tête, par « Ouvrir la carte » sur l'[accueil](accueil.md) ou par « Voir sur la carte » sur une fiche. Un ancien lien vers l'accueil qui porte une position, un quartier ou un filtre ouvre la carte avec les mêmes paramètres.

## Navigation

- Le fond de carte est le plan de l'IGN. Des boutons permettent de zoomer, de dézoomer et de remettre le nord en haut.
- Le zoom et le centre de la carte sont gardés dans l'adresse de la page : recharger ou partager le lien rouvre la même vue.
- Selon le zoom, la carte montre les quartiers (voir [Quartiers](quartiers.md)) ou les bâtiments.

## Bâtiments

- À partir du zoom 14, la carte dessine chaque bâtiment du territoire couvert, coloré selon l'étiquette énergie de son dernier DPE publié, de A (vert) à G (rouge). Un bâtiment sans DPE publié est gris.
- Seuls comptent ici les DPE rattachés à un bâtiment : un DPE qui n'est connu que par son adresse apparaît sur la fiche de l'adresse, pas sur la carte.
- Cliquer un bâtiment le met en évidence et ouvre le panneau « Bâtiment sélectionné » :
  - sa première adresse et le nombre de ses autres adresses (« +3 adresses »), ou « Aucune adresse » ;
  - son étiquette énergie (ou « Aucun DPE publié »), son année de construction (ou « Année inconnue ») et son identifiant national de bâtiment ;
  - un lien « Ouvrir la fiche » vers la [fiche](fiche-habitation.md) de son adresse choisie, sinon de sa première adresse. Un bâtiment sans adresse n'a pas de lien.
- Le panneau se ferme avec « Fermer », ou en cliquant hors de tout bâtiment.
- Un seul panneau est ouvert à la fois : choisir un bâtiment ou une adresse ferme la fiche d'un quartier, et inversement.
- Si le service ne répond pas, le panneau dit que le bâtiment est indisponible et la carte reste utilisable.

## Légende et filtres

- Le panneau « Légende et filtres » explique chaque couleur avec sa lettre, et le gris des bâtiments « Sans DPE publié ».
- On peut filtrer les bâtiments par étiquette énergie et par période de construction : « Avant 1949 », « 1949 à 1974 », « 1975 à 2000 », « 2001 à 2012 », « 2013 et après », « Année inconnue ». Ce sont les mêmes périodes que sur la fiche d'un quartier. La période vient de l'année indiquée dans le DPE.
- Un bâtiment masqué par un filtre n'est plus dessiné et ne peut plus être sélectionné d'un clic. Un bâtiment trouvé par la recherche s'affiche quand même.
- Les filtres actifs sont gardés dans l'adresse de la page et survivent au rechargement. « Tout afficher » les retire.
- Quand un groupe n'a plus aucune case cochée, le panneau dit qu'aucun bâtiment n'est dessiné.
- Le panneau est ouvert sur grand écran et replié sur téléphone, pour que la carte reste visible. En vue quartier, il rappelle qu'il faut zoomer pour voir les bâtiments.

## Sélection au clavier

- À partir du zoom 16, une liste « Bâtiments visibles » donne au plus 20 bâtiments dessinés, les plus proches du centre de la carte d'abord, chacun avec son étiquette énergie (« Bâtiment 1K3ZEF251TEQ, étiquette énergie D »). Sans bâtiment dessiné, la liste n'apparaît pas.
- La liste forme un seul arrêt de tabulation et se parcourt avec les flèches, Début et Fin.
- Choisir un bâtiment ouvre son panneau, lui donne le focus (même s'il était déjà ouvert) et le met en évidence sur la carte. Le bâtiment sélectionné, au clavier ou d'un clic, est marqué comme actuel dans la liste.
- Fermer le panneau, avec « Fermer » ou Échap, rend le focus à l'élément d'origine, ou à la carte si cet élément a quitté la page.

## Limites

- Aucune couche de ventes individuelles, ni de risques, ni de loyers sur la carte.
- Le fond de carte lui-même ne se parcourt pas au clavier : la liste des bâtiments visibles et celle des quartiers visibles en tiennent lieu.
