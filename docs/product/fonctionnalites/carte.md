# Carte

La carte sert à situer une adresse, parcourir les bâtiments et comparer les quartiers. Elle occupe sa propre page, `/carte`, sous l'en-tête, et part de la France métropolitaine. On y arrive par le lien « Carte » de l'en-tête, par « Ouvrir la carte » sur l'[accueil](accueil.md) ou par « Voir sur la carte » sur une fiche. Un ancien lien vers l'accueil qui porte une position, un quartier, une commune ou un filtre ouvre la carte avec les mêmes paramètres.

## Navigation

- À l'ouverture sans position partagée, le cadrage s'adapte à la taille de la carte pour englober la France métropolitaine, Corse comprise. Un voile translucide assombrit le fond au-delà des contours de la métropole et des cinq départements et régions d'outre-mer. Le fond reste visible sous le voile et les noms de lieux se lisent en entier au-dessus, même s'ils débordent sur la mer ou franchissent une frontière. Le contour simplifié vient d'Admin Express (IGN). [Contours France, La Manufacture des lamas, juillet 2026, Licence Ouverte 2.0](https://www.data.gouv.fr/datasets/contours-france/).
- Le fond de carte est le plan de l'IGN, recoloré pour ressembler à une vue d'en haut : le sol est vert, les rues blanches bordées de vert-gris, les chemins sable, la végétation et les parcs d'un vert plus soutenu, l'eau bleue, les zones bâties d'un vert pâle et les bâtiments du plan beige clair. Les cimetières, terrains de sport, pistes, ouvrages d'eau, voies ferrées, limites administratives, sable, rochers, lignes électriques et textes gardent les couleurs de l'IGN, comme tout élément du plan que le site ne connaît pas. Les courbes de niveau et leurs altitudes, le relief, les limites de parcelles et les numéros de section et de parcelle ne sont pas dessinés ; les noms des rues, les numéros de rue et les noms de sommets restent.
- Un morceau du plan qui ne se charge pas montre le vert du sol, et les bâtiments y gardent leurs couleurs ; si aucun ne se charge, bâtiments, quartiers et communes s'affichent sur ce vert. Les crédits du plan ne changent pas.
- En haut à gauche, « Les maisons » passe au zoom 16 et « Les quartiers » au zoom 12,5. La carte garde son centre, la sélection et les filtres, et l’inclinaison suit le seuil du zoom 16 (voir « De la 2D à la 3D en zoomant » ci-dessous). Si le centre est hors des quartiers couverts ou si le zoom est inférieur à 10, elle se recentre sur Balma. Les transitions respectent la préférence de réduction des animations.
- Le bouton de la vue en cours est plein, encre à texte blanc. Il reste sans effet si on appuie dessus. Il suit aussi le zoom manuel, « Les quartiers » dès le zoom 10 puis « Les maisons » à partir de 14. Sous le zoom 10, aucun des deux n’est enfoncé.
- Des boutons permettent de zoomer, de dézoomer et de remettre le nord en haut.
- Le zoom, le centre, l'orientation et l'inclinaison de la carte sont gardés dans l'adresse de la page : recharger ou partager le lien rouvre la même vue. Une adresse dont l'inclinaison dépasse 60° ou est négative, ou dont l'orientation sort de −180° à 180°, ouvre la vue par défaut, la France à plat, nord en haut. En mode automatique, un lien sans position s'ouvre à plat ; à 16 ou plus, un lien sans inclinaison s'incline à 60° et un lien qui porte une inclinaison explicite, même 0°, la garde. Les liens « Voir sur la carte » du site portent une position, sans inclinaison. Choisir une adresse dans la recherche passe au zoom 18 : la vue s'incline à 60° si le franchissement du seuil l'impose, et garde son inclinaison sinon.
- Selon le zoom, la carte montre les quartiers (voir [Quartiers](quartiers.md)) ou les bâtiments. Du zoom 8 au zoom 14, elle écrit aussi le nom des communes couvertes dans des étiquettes cliquables (voir [Communes](communes.md)).

## De la 2D à la 3D en zoomant

- Sous le zoom 16, la carte est à plat, nord en haut ; les bâtiments y sont dessinés, sans volume. À partir du zoom 16, la vue s'incline à 60° pour montrer les bâtiments en volume, et en redescendant sous 16, la carte revient à plat. Même si plusieurs coups de molette se succèdent pendant la bascule, la vue atteint 60°, le maximum du clic droit glissé. La bascule suit le zoom quel que soit le moyen de le changer : boutons de zoom, molette, clavier, gestes, recherche, « Les maisons » ou « Les quartiers ». Déplacer la carte ou zoomer en restant à 16 ou plus garde l'inclinaison en cours.
- En mode automatique, dès le zoom 16, les gestes d'inclinaison (clic droit glissé, deux doigts) restent possibles ; ils ne changent pas le choix mémorisé par le navigateur.
- Le bouton « Forcer la vue 2D » se tient sous les boutons de zoom et de boussole, à toutes les échelles, sur téléphone comme sur ordinateur. Appuyé, il garde la carte à plat malgré le zoom et les gestes d'inclinaison ; relâché, il rend la main à la vue automatique, qui incline à 60° dès le zoom 16. Sous le seuil, la carte est à plat dans les deux modes. Son état est lisible à l'écran et annoncé au clavier ; le choix est mémorisé dans le navigateur et retrouvé à la visite suivante. Si le navigateur refuse de l'enregistrer, le bouton fonctionne pour la consultation en cours. Ces changements de caméra se font sans animation quand le navigateur demande de réduire les animations.
- Du zoom 10 jusqu’au zoom 14, les [quartiers](quartiers.md) n’ont qu’un contour encre au sol, à plat comme en vue inclinée : ni volume, ni remplissage, le plan de l’IGN, ses voies et ses noms restent visibles à travers eux. Une limite commune à deux quartiers forme un seul trait, sans dédoublement quand on incline, tourne ou zoome. Une case « Prix au m² », sous le bouton « Forcer la vue 2D » dans la colonne de commandes à droite, ajoute dessous le prix médian au m² des maisons (voir [Quartiers](quartiers.md)). Le quartier choisi a son contour épaissi au trait, sans le surélever ni blanchir son intérieur.
- La carte est en 3D dès qu'elle est inclinée d'au moins 1°, quelle que soit la façon de l'incliner (le passage au zoom 16, la commande « Forcer la vue 2D » relâchée, un clic droit glissé, deux doigts).
- La boussole remet le nord en haut sans remettre la carte à plat.
- En vue inclinée, chaque bâtiment monte à sa hauteur : le dessus de chaque volume porte la couleur de son étiquette énergie (blanc cassé sans DPE publié), les façades un beige neutre, le tout légèrement transparent. Un bâtiment dont la hauteur n'est pas connue et ne peut pas être estimée reste à plat, à sa couleur. À plat, la carte ne change pas.
- En 3D, les filtres masquent les bâtiments comme à plat, un clic sur un bâtiment (façade ou toit) le sélectionne, et la liste « Bâtiments visibles » suit la même règle. Le bâtiment sélectionné a des murs très foncés, de la couleur de l'encre du site, son toit garde sa couleur, et un contour blanc épais l'entoure au sol.
- Au clavier, « Forcer la vue 2D » se trouve dans la carte, après les boutons de zoom et de boussole, et s'active avec Entrée ou Espace.

## Mise en page

- Sur un écran d'au moins 720 pixels de large, un seul panneau de 400 pixels se tient à droite de la carte, sans la recouvrir : la carte prend le reste de la largeur. Il dit ce que je regarde, ou ce que j'ai choisi.
- Le [pied de page](interface-commune.md#pied-de-page) reste toujours visible sous la carte et sous le panneau, sans faire défiler la page : la carte prend la hauteur restante entre l'en-tête et lui.
- Au clavier, on passe dans l'ordre de l'écran : l'en-tête, les boutons « Les maisons » et « Les quartiers », la carte, la barre de légende, le panneau, puis le pied de page.
- Sur un écran plus étroit (téléphone), le panneau devient une feuille posée juste au-dessus du pied de page, à trois hauteurs comptées dans l'espace au-dessus de lui : réduite, à moitié et en entier (il reste une petite bande en haut de l'écran). Le pied de page reste visible dans les trois cas. Sa poignée, « Agrandir ou réduire le panneau », passe d'une hauteur à la suivante. La feuille s'ouvre réduite et monte à moitié quand on choisit un bâtiment, une adresse, un quartier ou une commune ; la carte, elle, ne bouge pas.
- Sur téléphone, la barre de légende passe sous les deux boutons de vue, les boutons de zoom sous elle, et les crédits des fonds de carte en haut à gauche, sous elle aussi, pour que la feuille ne les cache pas.

## Le panneau sans sélection

- En-dessous du zoom 14 et sans sélection, le panneau ne montre qu’un message : « Choisissez une commune sur la carte. », « Choisissez un quartier sur la carte. » ou « Choisissez un quartier ou une commune sur la carte. » selon ce qui est sélectionnable à l’écran ; « Zoomez sur le territoire couvert pour voir les quartiers et les communes. » quand aucun quartier ni aucune commune ne l’est, ou « Chargement de la carte… » pendant le premier dessin. Les quartiers et les communes se choisissent alors sur la carte, par leur portion cliquable ou leur étiquette (voir [Quartiers](quartiers.md), [Communes](communes.md)) ; le panneau ne donne plus de liste pour eux.
- À partir du zoom 14, le panneau dit « Vous regardez » et nomme le quartier au centre de la carte, avec sa commune. Il invite à cliquer : « Cliquez un bâtiment pour voir son étiquette énergie et ouvrir sa fiche. » Il donne ensuite les prix médians au m² des maisons et des appartements du quartier, la barre de ses étiquettes énergie et le lien « Ouvrir la fiche du quartier », qui ouvre la [page du quartier](page-quartier.md).
- Ce quartier change à la fin de chaque déplacement de la carte. Quand le centre de la carte n'est dans aucun quartier couvert, le panneau dit « Hors du territoire pilote ». Tant que la carte n'a pas fini son premier dessin, il dit « Chargement de la carte… ».
- Si le service ne répond pas, le nom et la commune du quartier restent, avec « Les informations de ce quartier sont indisponibles pour le moment. ».

## Bâtiments

- À partir du zoom 14, la carte dessine chaque bâtiment du territoire couvert, coloré selon l'étiquette énergie de son dernier DPE publié, de A (vert) à G (rouge). Un bâtiment sans DPE publié est blanc cassé. À plat, chaque bâtiment est cerné d'un fin contour encre.
- Seuls comptent ici les DPE rattachés à un bâtiment : un DPE qui n'est connu que par son adresse apparaît sur la fiche de l'adresse, pas sur la carte.
- À partir du zoom 14, chaque bâtiment dont un DPE est publié porte aussi sa lettre (A à G), noire et droite à l'écran : sur le toit en vue inclinée, sur l'emprise à plat, y compris quand « Forcer la vue 2D » est appuyé. Une seule lettre par bâtiment, posée là où sa partie visible offre le plus de place : centrée sur le plus grand carré parallèle à l'écran qui tient tout entier dedans.
- La lettre n'apparaît que si un carré de 16 pixels de côté, centré dessus, tient entièrement dans la surface visible du bâtiment : sur un toit trop petit, sur un bâtiment coupé par le bord de l'écran ou masqué par un autre, le bâtiment garde sa seule couleur. Un bâtiment sans DPE publié ne porte jamais de lettre.
- Cliquer sur la lettre sélectionne le même bâtiment que cliquer son toit ou son emprise. Les lettres se cachent dès que la carte bouge (déplacement, zoom, rotation, inclinaison) et reviennent quand elle est à nouveau immobile, réévaluées pour la nouvelle vue : zoom, inclinaison, rotation, déplacement, redimensionnement de la fenêtre, arrivée des tuiles.
- Cliquer un bâtiment le met en évidence et remplace le contenu du panneau par « Bâtiment sélectionné », dans l'ordre :
  - « La maison » pour un bâtiment à une seule adresse dont l'usage est l'habitat individuel, « Le bâtiment » sinon, usage inconnu compris ;
  - en titre, son adresse choisie, sinon sa première, sans code postal ni commune (« 14 Rue Floréal »), suivie du nombre de ses autres adresses (« (+3 adresses) ») ; une adresse qui ne finit pas par un code postal et une commune s'écrit en entier ; « Aucune adresse » sans adresse ;
  - son étiquette énergie en grand, sur la couleur de l'étiquette (« Étiquette D »), puis « Pour l'énergie, sur une échelle de A à G. Diagnostic du 18/04/2023. », ou « Diagnostic non daté. » quand le DPE n'a pas de date ;
  - sans DPE publié, « Aucun DPE publié » en grand sur blanc cassé, puis « Le bâtiment est blanc cassé sur la carte. » ;
  - son année de construction (ou « Année inconnue ») et sa hauteur ; la hauteur est celle que la carte dessine en 3D : « environ 12 m », arrondie au mètre, quand elle est connue ; sinon estimée à 3 m par niveau, « environ 9 m, estimée d’après ses 3 niveaux » (« environ 3 m, estimée d’après son niveau » pour un seul) ; sinon « Hauteur non renseignée » ;
  - « Source : DPE (ADEME), BDNB (CSTB) » ;
  - un bouton « Ouvrir la maison », ou « Ouvrir la fiche » pour « Le bâtiment », vers la [fiche](fiche-habitation.md) de son adresse choisie, sinon de sa première adresse.
- Un bâtiment sans adresse n'a ni fiche ni bouton : le panneau donne à la place son identifiant national de bâtiment, qu'il ne montre pas pour les autres.
- Pendant le chargement, ou si le service ne répond pas, le panneau dit « Le bâtiment », avec « Bâtiment » en titre.
- « Fermer », ou un clic hors de tout bâtiment, rend au panneau son contenu sans sélection.
- Une seule sélection à la fois : choisir un bâtiment ou une adresse ferme la fiche d'un quartier, et inversement. Une adresse sans bâtiment s'ouvre de la même façon, dans « Adresse sélectionnée », avec le bouton « Ouvrir la fiche ».
- Si le service ne répond pas, le panneau dit que le bâtiment est indisponible et la carte reste utilisable.

## Légende et filtres

- La légende est une barre posée en bas de la carte, centrée sur sa largeur. En vue maisons, elle commence par « La couleur est l'étiquette énergie. » et donne les étiquettes A à G, chacune sur sa couleur, et « Sans DPE » sur le blanc cassé, avec un fin contour.
- Chaque étiquette est un bouton qui masque ou rend ses bâtiments ; une étiquette masquée est barrée et pâlie.
- En vue quartiers, la légende dit « Cliquez sur un quartier pour le découvrir. », ou « Prix médian des maisons au m², si disponible. » quand la case « Prix au m² » est cochée ; le bouton « Filtres » reste à côté. Le volet « Filtres » indique combien d’étiquettes énergie sont masquées quand il y en a. « Tout afficher » rétablit les étiquettes et les périodes.
- Sous le zoom 10, la barre montre les étiquettes avec « Zoomez pour voir les bâtiments ».
- Le bouton « Filtres » de la barre ouvre les périodes de construction : « Avant 1949 », « 1949 à 1974 », « 1975 à 2000 », « 2001 à 2012 », « 2013 et après », « Année inconnue ». La période vient de l'année indiquée dans le DPE. On y trouve aussi l'explication des couleurs, « Tout afficher », qui retire tous les filtres, la source des DPE et l'origine des hauteurs de la vue 3D : la Base de données nationale des bâtiments (BDNB), une estimation à 3 m par niveau sans hauteur connue, et un bâtiment à plat sans l'un ni l'autre.
- Un bâtiment masqué par un filtre n'est plus dessiné et ne peut plus être sélectionné d'un clic. Un bâtiment trouvé par la recherche s'affiche quand même.
- Les filtres actifs sont gardés dans l'adresse de la page et survivent au rechargement.
- Sauf en vue quartiers, quand plus aucune étiquette ou plus aucune période n'est choisie, la carte dit « Aucun bâtiment affiché : choisissez au moins une étiquette et une période. ».

## Sélection au clavier

- À partir du zoom 16, quand des bâtiments sont dessinés, le panneau commence par un lien d'évitement, « Parcourir les bâtiments visibles au clavier », qui n'apparaît que lorsqu'il a le focus.
- Il ouvre dans le panneau la liste « Bâtiments visibles » : au plus 20 bâtiments dessinés, les plus proches du centre de la carte d'abord, et le focus va dans la liste. Chaque bâtiment y est nommé par sa première adresse complète puis son étiquette (« 14 Rue Floréal, 31130 Balma, étiquette énergie D »), ou par son identifiant national (« Bâtiment 1K3ZEF251TEQ, étiquette énergie D ») s'il n'a pas d'adresse, tant que son adresse se charge, ou si le service ne répond pas.
- La liste forme un seul arrêt de tabulation et se parcourt avec les flèches, Début et Fin. « Fermer la liste » rend le focus au lien d'évitement.
- Choisir un bâtiment ouvre « Bâtiment sélectionné », lui donne le focus et le met en évidence sur la carte. Le bâtiment sélectionné, au clavier ou d'un clic, est marqué comme actuel dans la liste.
- Fermer une sélection, avec « Fermer » ou Échap, revient au panneau d'avant et rend le focus à l'élément d'origine, ou à la carte si cet élément a quitté la page.

## Limites

- Aucune couche de ventes individuelles, ni de risques, ni de loyers sur la carte.
- La vue 3D dessine des volumes à toit plat, sans relief du terrain ni ombres, et seulement sur cette carte : la page quartier et la page commune restent à plat.
- Le fond de carte lui-même ne se parcourt pas au clavier : en-dessous du zoom 14, les quartiers et les communes se choisissent sur la carte, à la souris ou au tactile ; à partir du zoom 14, la liste des bâtiments visibles en tient lieu (voir l’[ADR 0034](../../adr/0034-choisir-quartiers-communes-sur-la-carte.md)).
- Pas de liste des bâtiments visibles à la souris, ni de recherche par critères dans le panneau, ni de largeur de panneau réglable.
- Sur téléphone, la carte ne se recentre pas quand la feuille cache le bâtiment choisi.
