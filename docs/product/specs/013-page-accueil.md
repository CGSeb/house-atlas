# 013 · Page d'accueil

Statut : prêt
Dépend de : rien
Vérifiée : 2026-11-20
Maquette : `docs/product/maquettes/accueil.html`

Les specs 001 à 012 citées ici sont livrées : leur comportement est décrit dans `docs/product/fonctionnalites/`, et la correspondance entre numéros et pages est dans `docs/adr/0012-documentation-fonctionnelle.md`.

## Objectif utilisateur

En arrivant sur le site, je comprends ce qu'il fait et quel territoire il couvre, et je cherche une adresse sans avoir à manipuler une carte.

## Critères d'acceptation

- [ ] `/` est une page d'accueil ; la carte passe sur `/carte`, avec les mêmes paramètres qu'aujourd'hui (`#zoom/lat/lon`, `?quartier=`, filtres de la spec 005). Tous les liens internes (« Voir sur la carte », « Revenir à la carte », retour des fiches) mènent à `/carte`.
- [ ] Un ancien lien vers la carte reste valable : `/` avec une position (`#…`), un quartier ou un filtre dans l'URL ouvre `/carte` avec les mêmes paramètres.
- [ ] L'accueil montre, dans cet ordre : la couverture (« Pilote : Balma et Pechbusque (Haute-Garonne) »), le titre « Tout ce que les données publiques disent d'une adresse », une phrase qui nomme les thèmes (énergie, bâtiment, risques, services, prix du quartier) et la source de chaque information, puis le champ « Rechercher une adresse » en grand. Sur l'accueil, l'en-tête ne répète pas la recherche.
- [ ] Choisir une suggestion de la recherche ouvre directement la fiche de l'adresse (`/habitations/<identifiant BAN>`).
- [ ] Sous la recherche, quatre cartes présentent ce que contient une fiche (Énergie, Bâtiment, Risques, Prix et loyers), puis un bloc « Explorer le territoire pilote » dessine le contour des quartiers du pilote, donne le nombre de quartiers, de bâtiments et de DPE (« 9 quartiers, 7 186 bâtiments et 4 078 DPE » sur l’extrait du 20/11/2026 ; le nombre de DPE change avec la spec 011), et mène à la carte (« Ouvrir la carte »).
- [ ] Le pied de page nomme les sources publiques et rappelle que le site ne montre aucune vente individuelle.
- [ ] La page tient en une colonne sur téléphone, sans défilement horizontal.
- [ ] Une adresse inconnue du site (par exemple `/nimporte-quoi`) répond en 404 avec une page « Page introuvable » en français, sous l'en-tête du site : la phrase « Cette page n'existe pas ou a été déplacée. », puis les liens « Revenir à l'accueil » (`/`) et « Ouvrir la carte » (`/carte`). Les pages « Adresse introuvable » des fiches gardent leurs textes.
- [ ] Dans l'en-tête, le lien « Carte » porte `aria-current="page"` sur `/carte`, et sur aucune autre page.

## Données

Les nombres du bloc territoire sont comptés dans la base au chargement de la page, pas écrits en dur : les zones de `iris_zone` (une commune non découpée compte pour un quartier), les bâtiments de `building`, et les DPE rattachés à une adresse ou à un bâtiment, les seuls qui apparaissent sur le site (spec 011). Le contour vient de `iris_zone`.

## Preuve attendue

Une recette `verify` : l'accueil en desktop et en téléphone avec `expect-accessible`, une recherche qui mène à la fiche, un ancien lien `/#18/43.614343/1.495622` qui ouvre `/carte` à la même position, les nombres du bloc territoire recoupés avec `verify db`, et `/nimporte-quoi` qui montre « Page introuvable » sous l'en-tête, avec `expect-accessible`. Les fiches `home-map`, `address-search` et toutes celles qui partent de `/` sont mises à jour pour `/carte`.

## Hors périmètre

L'indexation de l'accueil par les moteurs de recherche (la vision la permet pour une page sans adresse, une spec dédiée la traitera). Un contenu éditorial (actualités, guides). Des exemples d'adresses cliquables sous la recherche.
