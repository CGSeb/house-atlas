# Accueil

En arrivant, je comprends en une phrase ce que fait le site, et je tape mon adresse.

## Contenu

L'accueil montre, de haut en bas :

- l'en-tête commun, sur le ciel ; il ne répète pas la recherche et garde la marque et le lien « Carte » ;
- la scène : sur le ciel, le titre « Regardez dans la maison avant d'y entrer », le champ « Rechercher une adresse » avec son libellé visible au-dessus, le bouton « Ouvrir la maison » et la phrase « Pour l'instant à Balma et Pechbusque. ». En bas de la scène, une rue de maisons dessinée, dont une, au centre, est ouverte en coupe et meublée. Ce dessin est une illustration : les lecteurs d'écran ne le lisent pas ;
- sous la scène, une bande blanche : « Énergie, bâtiment, risques, services et prix du quartier, avec la source de chaque information. », les chiffres du territoire (« 9 quartiers, 7 186 bâtiments et 4 108 DPE ») et « Ouvrir la carte », qui mène à la [carte](carte.md) ;
- le [pied de page](interface-commune.md#pied-de-page) commun à toutes les pages.

L'en-tête, le ciel et la rue remplissent la hauteur de la fenêtre : la bande blanche apparaît en faisant défiler la page. Sur une fenêtre basse, la scène grandit pour que le titre, la recherche et la rue ne se recouvrent jamais.

« Ouvrir la maison » est le seul bouton plein de la page ; « Ouvrir la carte » est un bouton secondaire.

## La recherche

- Choisir une suggestion ouvre directement la [fiche de l'adresse](fiche-habitation.md) (voir [Recherche d'adresse](recherche-adresse.md)). Entrée dans le champ ouvre la première suggestion.
- « Ouvrir la maison » ouvre la fiche de la première suggestion affichée.
- Tant qu'aucune suggestion n'est affichée (recherche en cours, aucune adresse trouvée, service indisponible, liste fermée ou champ vide), « Ouvrir la maison » n'ouvre aucune fiche : il replace le curseur dans le champ, et rouvre la liste si le texte a au moins 3 caractères.
- Aller jusqu'au bouton, à la souris ou au clavier, ne ferme pas la liste des suggestions.

## Les chiffres du territoire

- Ils sont comptés quand les données changent, puis relus tels quels jusqu'au changement suivant : ils suivent le territoire couvert sans être écrits à la main.
- Une commune qui n'est pas découpée en quartiers compte pour un quartier (Pechbusque).
- Seuls comptent les DPE rattachés à une adresse ou à un bâtiment, les seuls qui apparaissent sur le site.
- En attendant les chiffres, la bande affiche « Chargement des chiffres du territoire… » ; la recherche ne les attend pas.
- Si le service ne répond pas, la bande dit que les chiffres du territoire pilote sont indisponibles pour le moment, et « Ouvrir la carte » reste là.

## Ouvrir la carte

Venir sur l'accueil ne télécharge pas la carte : ni sa page, ni son moteur, ni ses tuiles. Les deux liens vers la carte, « Carte » dans l'en-tête et « Ouvrir la carte » dans la bande, ne préparent sa page qu'au survol ou à la prise de focus au clavier. Le clic, la touche Entrée ou un appui l'ouvrent aussitôt, même quand cette préparation a échoué ; ouvrir la carte dans un autre onglet et revenir en arrière restent possibles.

## Anciens liens vers la carte

La carte occupait l'accueil. Un ancien lien vers la carte reste valable : un lien vers l'accueil qui porte une position, un quartier ou un filtre ouvre la carte avec les mêmes paramètres.

## Téléphone

- La scène tient en une colonne : le titre, le champ, le bouton « Ouvrir la maison » en dessous, sur toute la largeur, la phrase sur les communes couvertes, puis la rue.
- Les suggestions et les messages de la recherche s'ouvrent sous le bouton, qui reste visible, par-dessus le dessin de la rue.
- Le dessin de la rue se coupe aux bords de l'écran ; la maison ouverte reste entière. Rien ne défile horizontalement, même sur un écran de 360 px.

## Limites

- L'accueil n'est pas indexé par les moteurs de recherche, comme les autres pages.
- Pas d'actualités ni de guides, pas d'exemples d'adresses à cliquer.
- La maison ouverte de la rue est un dessin : elle ne montre pas une vraie adresse.
