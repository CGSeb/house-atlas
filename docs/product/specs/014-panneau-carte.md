# 014 · Panneau unique de la carte

Statut : prêt
Dépend de : 013
Vérifiée : 2026-11-20
Maquette : `docs/product/maquettes/carte.html` (`?quartier=310440102`, `?batiment=1`)

Les specs 001 à 012 citées ici sont livrées : leur comportement est décrit dans `docs/product/fonctionnalites/`, et la correspondance entre numéros et pages est dans `docs/adr/0012-documentation-fonctionnelle.md`.

## Objectif utilisateur

Sur la carte, je vois la carte : un seul panneau à côté me dit ce que je regarde ou ce que j'ai choisi, et la légende ne la recouvre plus. Sur téléphone, la carte reste visible pendant que je lis.

## Critères d'acceptation

- [ ] Sur desktop, un seul panneau de 400 px à gauche de la carte remplace les cartes flottantes « Quartiers visibles », « Bâtiments visibles », « Légende et filtres » et les panneaux de sélection. Il ne recouvre pas la carte.
- [ ] Sans sélection, à l'échelle des quartiers (zoom 10 à moins de 14), le panneau montre « Quartiers visibles » : chaque quartier avec sa commune, son nombre de bâtiments, une mini-barre de ses étiquettes DPE et le prix médian au m² de ses appartements quand la spec 004 l'affiche ; sinon, aucun prix. La liste garde le comportement clavier de la spec 003.
- [ ] Sans sélection, à l'échelle des bâtiments (zoom 14 et plus), le panneau montre le quartier au centre de la carte (« Vous regardez », son nom, sa commune), une invitation « Cliquez un bâtiment pour voir son étiquette énergie et ouvrir sa fiche. », ses prix médians maisons et appartements, la barre de ses étiquettes et un lien vers sa fiche. Ce quartier est recalculé à la fin de chaque déplacement de la carte. Hors des quartiers chargés : « Hors du territoire pilote ».
- [ ] La liste « Bâtiments visibles » n'est plus affichée. À partir du zoom 16, comme la liste de la spec 006, un lien d'évitement « Parcourir les bâtiments visibles au clavier », visible seulement quand il a le focus, l'ouvre dans le panneau, avec le comportement de la spec 006 ; chaque bâtiment y est nommé par sa première adresse puis son étiquette (« 14 Rue Floréal, étiquette énergie D »), ou par son identifiant RNB s'il n'a pas d'adresse.
- [ ] Une sélection (quartier, bâtiment, adresse) remplace le contenu du panneau, avec un bouton « Fermer » qui revient à l'état sans sélection et rend le focus comme le dit la spec 006. Un quartier montre ses tuiles (prix maisons, prix appartements, loyer, bâtiments), sa barre d'étiquettes et « Ouvrir la fiche du quartier ». Un bâtiment montre sa première adresse et le nombre des autres, son étiquette en grand, son année et son identifiant RNB, et « Ouvrir la fiche ».
- [ ] La légende devient une barre en bas de la carte : les étiquettes A à G et « Sans DPE publié », chacune un bouton bascule (`aria-pressed`) qui filtre la carte comme la spec 005. À l'échelle des quartiers, elle ajoute « Zoomez pour voir les bâtiments ». Les filtres de période de construction s'ouvrent depuis un bouton « Filtres » de cette barre. Les filtres restent dans l'URL.
- [ ] Sur téléphone, le panneau devient une feuille en bas de l'écran, à trois hauteurs (réduite, moitié, plein écran), changées par une poignée qui est un bouton « Agrandir ou réduire le panneau ». Elle s'ouvre réduite et monte à moitié quand on sélectionne quelque chose. La barre de légende passe en haut de la carte.

## Données

Le quartier au centre de la carte est celui dont le contour IRIS contient le centre. Les chiffres du panneau quartier sont ceux des specs 003, 004 et 009.

## Preuve attendue

Une recette `verify` en desktop et en téléphone : liste des quartiers, quartier au centre à l'échelle des bâtiments, sélection d'un quartier puis d'un bâtiment, fermeture, filtre par la barre de légende, avec `expect-painted` et `expect-accessible`. La recette clavier de la spec 006 rejouée par le lien d'évitement. Les fiches `neighbourhood-map`, `keyboard-selection`, `map-filters` et `building-map` sont mises à jour.

## Hors périmètre

Une liste de bâtiments visible à la souris. La recherche par critères (étiquette, année) dans le panneau.
