# Interface commune

Sur toutes les pages, on reconnaît le même site : mêmes couleurs, mêmes façons de montrer un chiffre, une alerte ou une source. Aucune information technique qui ne concerne pas l'utilisateur n'est affichée.

Dans l'onglet du navigateur, un H sous un toit rouge sur fond bleu ciel permet de repérer House Atlas parmi les pages ouvertes.

## En-tête

Chaque fois que le nom « House Atlas » apparaît dans un en-tête, la petite maison de l'onglet se trouve à sa gauche. Un clic sur la maison ou sur le nom ramène à l'accueil.

- L'en-tête commun montre la marque « House Atlas », qui ramène à l'accueil, le champ « Rechercher une adresse » et un lien « Carte ».
- La [fiche habitation](fiche-habitation.md) garde cet en-tête pendant le chargement, sur « Adresse introuvable » et sur « Informations indisponibles pour le moment ». Une fois chargée, elle le remplace par son propre en-tête avec l'adresse et son résumé. Les pages quartier et commune gardent l'en-tête commun.
- Sur l'[accueil](accueil.md), l'en-tête ne répète pas la recherche, déjà en grand dans la page : il garde la marque et « Carte ».
- Sur la carte, le lien « Carte » est marqué comme page actuelle, pour les lecteurs d'écran comme à l'écran ; il ne l'est sur aucune autre page.
- Sur téléphone (moins de 720 px de large), l'en-tête garde la marque et « Carte », et remplace le champ par un bouton loupe « Rechercher une adresse ». Ce bouton ouvre la recherche en plein écran ; Échap ou « Fermer » la referme et rend le focus à la loupe. Ce plein écran concerne l'en-tête commun : une [fiche habitation](fiche-habitation.md) chargée, elle, ouvre sa recherche dans son propre en-tête, à toutes les largeurs.
- Sur la carte, choisir une adresse dans la recherche centre la carte sur elle (voir [Recherche d'adresse](recherche-adresse.md)). Sur toute autre page, cela ouvre la [fiche de l'adresse](fiche-habitation.md).

## Pied de page

- Chaque page se termine par le même pied de page : l'accueil, la carte, les pages quartier et commune, la fiche habitation, la page « Sources des données » et la page « Page introuvable », comme les pages « Adresse introuvable », « Quartier introuvable », « Commune introuvable », les pages « … indisponibles pour le moment » et les chargements.
- Il tient sur une ligne centrée : « House Atlas · Sources des données · Le site ne montre aucune vente individuelle. ». Sur téléphone, la ligne peut passer sur deux lignes.
- « Sources des données » mène à la page des [sources des données](sources.md), dans le même onglet. Sur cette page, le lien est marqué comme page actuelle, pour les lecteurs d'écran comme à l'écran ; il ne l'est sur aucune autre page.
- Sur une page plus haute que l'écran, le pied de page est sous le contenu. Sur la [carte](carte.md), il reste toujours visible sous la carte et sous le panneau, sans faire défiler la page.

## Page introuvable

Une adresse inconnue du site (une faute de frappe, un lien périmé) affiche, sous l'en-tête, la page « Page introuvable » : « Cette page n'existe pas ou a été déplacée. », puis les liens « Revenir à l'accueil » et « Ouvrir la carte ». La fiche d'une adresse inconnue garde sa propre page « Adresse introuvable » (voir [Fiche habitation](fiche-habitation.md)).

## Service indisponible

L'état du service n'est pas affiché quand tout va bien. Quand le service ne répond pas, un bandeau apparaît sous l'en-tête et est annoncé aux lecteurs d'écran : « Le service est momentanément indisponible : certaines informations peuvent manquer. »

## Thème

Le site est toujours clair, aux couleurs de « La coupe » : texte bleu nuit sur fond très pâle, en-tête couleur ciel, rouge de toit pour le choix en cours, le focus et le triangle des alertes, qui gardent leur fond et leur texte d’avertissement. Un navigateur réglé en sombre affiche la même chose, pages et carte. Il n'y a pas de sélecteur de thème.

- Les liens sont de la couleur du texte, et toujours soulignés dans un texte.
- Dans l'en-tête, couleur ciel, le lien « Carte » a un fond blanc quand il est survolé ou que la carte est la page actuelle.
- Dans une liste, la ligne choisie est écrite en rouge sur fond grisé.
- Les boutons sont des rectangles aux coins arrondis. Le bouton principal est plein, de la couleur du texte, à texte blanc ; le bouton secondaire est blanc, au contour épais de la couleur du texte ; un bouton discret, comme « Fermer » ou la loupe, n’a ni fond ni contour et pâlit au survol. Au clavier, un contour rouge entoure le bouton qui a le focus.
- Le champ « Rechercher une adresse » est un rectangle blanc aux coins arrondis, au contour épais de la couleur du texte.

## Typographie

Tout le site est écrit en Bricolage Grotesque, servie par le site lui-même, en trois graisses :

- très grasse pour la marque, les titres de page et de section, les valeurs en grand et les lettres des étiquettes énergie ;
- grasse pour les boutons, les liens d’action, l’onglet choisi et les titres de groupe ;
- normale pour le reste.

Les chiffres clés sont en chiffres tabulaires, alignés d’une ligne à l’autre.

## Accessibilité

- Tout se fait au clavier.
- Aucune information ne repose sur la seule couleur : une étiquette énergie affiche toujours sa lettre, et les icônes ne portent jamais seules une information.
- Les actions sont des boutons et les navigations des liens. « Fermer » est un bouton dans tous les panneaux.
- Les graphiques ont une alternative textuelle.
- L'interface est en français courant et explique les sigles (DPE, IRIS, PPR).
