# 013 · Page d'accueil

Statut : prêt
Dépend de : 012
Maquette : `docs/product/maquettes/accueil.html`

## Objectif utilisateur

En arrivant sur le site, je comprends ce qu'il fait et quel territoire il couvre, et je cherche une adresse sans avoir à manipuler une carte.

## Critères d'acceptation

- [ ] `/` est une page d'accueil ; la carte passe sur `/carte`, avec les mêmes paramètres qu'aujourd'hui (`#zoom/lat/lon`, `?quartier=`, filtres de la spec 005). Tous les liens internes (« Voir sur la carte », « Revenir à la carte », retour des fiches) mènent à `/carte`.
- [ ] Un ancien lien vers la carte reste valable : `/` avec une position (`#…`), un quartier ou un filtre dans l'URL ouvre `/carte` avec les mêmes paramètres.
- [ ] L'accueil montre, dans cet ordre : la couverture (« Pilote : Balma et Pechbusque (Haute-Garonne) »), le titre « Tout ce que les données publiques disent d'une adresse », une phrase qui nomme les thèmes (énergie, bâtiment, risques, services, prix du quartier) et la source de chaque information, puis le champ « Rechercher une adresse » en grand.
- [ ] Choisir une suggestion de la recherche ouvre directement la fiche de l'adresse (`/habitations/<identifiant BAN>`).
- [ ] Sous la recherche, quatre cartes présentent ce que contient une fiche (Énergie, Bâtiment, Risques, Prix et loyers), puis un bloc « Explorer le territoire pilote » dessine le contour des quartiers du pilote, donne le nombre de quartiers, de bâtiments et de DPE, et mène à la carte (« Ouvrir la carte ») et à un quartier.
- [ ] Le pied de page nomme les sources publiques et rappelle que le site ne montre aucune vente individuelle.
- [ ] La page tient en une colonne sur téléphone, sans défilement horizontal.

## Données

Les nombres du bloc territoire (quartiers, bâtiments, DPE) sont comptés dans la base au chargement de la page, pas écrits en dur. Le contour vient de `iris_zone`.

## Preuve attendue

Une recette `verify` : l'accueil en desktop et en téléphone avec `expect-accessible`, une recherche qui mène à la fiche, un ancien lien `/#18/43.614343/1.495622` qui ouvre `/carte` à la même position, et les nombres du bloc territoire recoupés avec `verify db`. Les fiches `home-map`, `address-search` et toutes celles qui partent de `/` sont mises à jour pour `/carte`.

## Hors périmètre

L'indexation de l'accueil par les moteurs de recherche (la vision la permet pour une page sans adresse, une spec dédiée la traitera). Un contenu éditorial (actualités, guides).
