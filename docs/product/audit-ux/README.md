# Audit UI/UX — 20 novembre 2026

État du site après les specs 001 à 010, sur les données pilotes (Balma, Pechbusque). Captures faites dans un vrai navigateur, en 1440×900 (`-desk`) et en 390×844 (`-phone`). Les fiches sont capturées sur toute leur hauteur.

| Écran                                        | Captures                                                                                         |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Accueil (France entière)                     | `01-home-*`                                                                                      |
| Commune, quartiers visibles                  | `02-commune-*`, `03-neighbourhoods-*`                                                            |
| Fiche quartier (La Plaine, Pechbusque)       | `04-neighbourhood-sheet-*`, `05-neighbourhood-pechbusque-*`                                      |
| Bâtiments, bâtiment sélectionné              | `06-buildings-*`, `07-building-selected-*`                                                       |
| Résultat d'une recherche                     | `09-search-result-*`                                                                             |
| Fiche habitation (maison, copropriété, etc.) | `11-dwelling-house-*`, `12-dwelling-condo-*`, `13-dwelling-no-dpe-*`, `14-dwelling-pechbusque-*` |
| Adresse introuvable                          | `15-not-found-*`                                                                                 |

## Ce qui marche

- Les principes de `vision.md` sont tenus partout : chaque bloc cite sa source, les absences sont dites (« Aucun DPE publié », « Données insuffisantes »), les sigles sont expliqués.
- Tout est atteignable au clavier, et les listes « Quartiers visibles » et « Bâtiments visibles » doublent la carte pour qui ne la voit pas.
- La carte colorée par étiquette DPE se lit tout de suite à l'échelle des bâtiments.

## Problèmes, du plus important au moins important

### 1. Pas de point d'entrée ni de promesse

- L'accueil montre l'Europe entière, avec Londres et Madrid, et aucune phrase sur ce que fait le site. Le pilote ne couvre que Balma et Pechbusque, mais rien ne le dit ni n'y emmène.
- La recherche est un champ discret en haut à gauche, au même niveau que les contrôles de la carte. Or c'est le parcours n° 1 de la vision.
- « API ok · PostGIS 3.6.4 » occupe l'en-tête : c'est une information de développeur, pas de visiteur.

### 2. La carte est encombrée par trois panneaux qui se chevauchent

- Sur desktop, « Quartiers visibles » ou « Bâtiments visibles », « Légende et filtres » et la fiche sélectionnée sont trois cartes flottantes indépendantes, de hauteurs différentes, qui couvrent environ un tiers de la carte (`03`, `04`, `07`).
- La légende déployée par défaut pèse plus que la carte qu'elle explique, et répète « Zoomez pour voir les bâtiments » en gras même quand on ne peut rien en faire.
- La liste « Bâtiments visibles » nomme les bâtiments par identifiant RNB (« Bâtiment 6MP32W9TEHX4 ») : utile au lecteur d'écran, illisible pour les autres. L'adresse serait le nom attendu.

### 3. Sur téléphone, les panneaux se recouvrent et cachent la carte

- La fiche quartier occupe tout l'écran par-dessus la liste des quartiers, qui dépasse sur la droite (`04-…-phone`). La fiche bâtiment chevauche la liste « Bâtiments visibles » (`07-…-phone`).
- Il n'y a pas de modèle mobile : pas de panneau du bas qu'on tire, pas de bascule carte / liste.

### 4. La fiche quartier ne suit pas l'ordre de lecture

- L'ordre actuel est : Prix (deux tableaux annuels), Loyers, puis seulement le nombre de bâtiments, les étiquettes DPE et les périodes de construction, sans titre de section.
- Le résumé (ce qu'est ce quartier) arrive en dernier ; les tableaux de détail par année arrivent en premier.
- Le panneau est étroit (≈ 320 px) pour des tableaux à trois colonnes et des textes explicatifs longs : il faut beaucoup défiler, et le panneau est coupé en bas de l'écran.
- Il n'y a pas de lien vers une page du quartier, alors que l'habitation en a une.

### 5. La fiche habitation est une longue colonne sans hiérarchie

- Neuf cartes de même poids, empilées : Adresse, Bâtiment, Copropriété, DPE, Risques, Services, Parcelle, Quartier IRIS. Environ 2 500 px sur desktop, plus de 5 000 sur téléphone.
- Pas de résumé en tête : l'étiquette énergie, l'année, le type de logement, l'alerte argiles « exposition forte » sont enfouis dans leurs blocs.
- La carte « Adresse » répète le titre de la page. « Parcelle » et « Quartier IRIS » sont en bas, après les services.
- Les informations les plus fortes (exposition forte aux argiles, étiquette G) n'ont aucun traitement visuel qui les distingue d'une ligne neutre.
- Pas de sommaire ni d'ancres pour sauter au bloc voulu, pas de petite carte de situation : la seule façon de voir où est l'adresse est de quitter la page.
- La colonne de 500 px au centre d'un écran de 1440 px laisse les deux tiers de la largeur vides.

### 6. Deux langages visuels pour les mêmes données

- Le panneau bâtiment de la carte et la fiche habitation montrent les mêmes faits (étiquette, année, RNB) avec des mises en page différentes.
- Le panneau quartier sur la carte et la fiche habitation n'utilisent ni les mêmes titres, ni les mêmes espacements, ni le même traitement des sources.
- Les sources sont en petit gris à la fin de chaque bloc, parfois sur trois lignes : utile, mais elles pèsent autant que le contenu dans les fiches longues.

### 7. Détails

- Les liens « Fermer », « Ouvrir la fiche », « Voir sur la carte », « Retour à la carte » sont des liens soulignés bleus quand ce sont des actions : un bouton serait plus clair.
- La recherche qui trouve plusieurs adresses affiche « (+3 adresses) » dans le champ, sans dire lesquelles.
- La typographie a deux tailles utiles (titre de bloc, texte) : les chiffres clés (prix médian, loyer) n'ont pas de mise en avant.

## Ce que la refonte doit régler

1. Une **page d'accueil** qui dit ce que fait le site, place la recherche au centre et emmène vers le territoire couvert.
2. **Un seul panneau latéral** sur la carte, qui contient tour à tour la liste visible, la fiche sélectionnée et les filtres ; la légende repliée en un bandeau compact.
3. **Un modèle mobile** : panneau du bas à trois hauteurs (réduit, moitié, plein écran), la carte toujours visible au-dessus.
4. **Un résumé en tête des fiches** (habitation et quartier) : les 4 à 6 faits clés, avec les alertes mises en avant, puis le détail par sections repliables ou avec sommaire.
5. **Des composants partagés** pour un fait, un chiffre clé, une alerte, une source, une section, utilisés à l'identique sur la carte et dans les fiches.
6. **Une page quartier** au même niveau que la page habitation, si on veut pouvoir la partager.
