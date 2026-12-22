# Direction de design : « La coupe »

Ce document est à l'interface ce que `vision.md` est au produit : il fixe l'organisation des écrans et le langage visuel que chaque spec d'interface suit. Ses maquettes sont les images de `maquettes/la-coupe/`.

Statut : direction validée le 19/12/2026, en cours de construction. Tant qu'une spec n'est pas livrée, l'écran garde son ancienne apparence ; `fonctionnalites/` dit ce que le site fait aujourd'hui.

## Intention

On regarde dans la maison avant d'y entrer. Chaque rubrique d'une adresse est un **dessin en coupe** : la maison ouverte, son toit, son sol, sa rue. Les informations sont des légendes posées sur ce dessin, et on lit le détail en choisissant une légende. Le dessin aide à comprendre ; il n'est jamais une donnée.

## Les écrans

| Écran                 | Rôle                                                               | Maquettes                                                                                                               |
| --------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Accueil               | Dire en une phrase ce que fait le site, chercher une adresse       | `accueil`                                                                                                               |
| Carte                 | Situer, parcourir, comparer les quartiers et les bâtiments         | `carte`, `carte-quartiers`, `essai-carte` (essai des couleurs sur le vrai plan)                                         |
| Fiche, premier onglet | L'essentiel d'une adresse, et ce qu'il faut savoir d'abord         | `la-maison`, `immeuble`                                                                                                 |
| Fiche, rubriques      | Tout ce qu'on sait, rubrique par rubrique                          | `energie`, `batiment`, `renovation`, `copropriete`, `copropriete-vide`, `services`, `risques`, `quartier`, `references` |
| Fiche d'un immeuble   | Les mêmes rubriques, avec un immeuble                              | `immeuble-energie`, `immeuble-batiment`                                                                                 |
| Quartier, commune     | Prix, loyers, parc : mise en page actuelle, aux nouvelles couleurs | aucune                                                                                                                  |

Chaque nom est une image de 1 280 px de large ; la même avec `-telephone` fait 390 px.

**Maquettes et specs** : pour l'aspect (formes, places, proportions), la maquette fait foi ; pour les textes, les chiffres et le comportement, la spec fait foi. Les maquettes montrent des cas réels, pas tous les cas.

## Les dessins et leurs légendes

Ces règles valent pour tous les dessins de la fiche. Une spec ne les répète pas ; elle dit seulement ses exceptions.

Exception : les onglets Risques, Quartier, Énergie, Bâtiment, Rénovation et Copropriété présentent le dessin en pastilles numérotées et une liste numérotée sous lui, à toutes les largeurs, sans trait ni bande encre ; le décrivent leurs [fiches fonctionnelles](fonctionnalites/risques-adresse.md), Quartier, Énergie, Bâtiment, Rénovation et Copropriété dans la [fiche habitation](fonctionnalites/fiche-habitation.md).

### Le gabarit des rubriques

Sous le dessin, toutes les rubriques de la fiche partagent un gabarit : un fond blanc continu d'un bord à l'autre de la rubrique, derrière les titres et entre les groupes ; les contenus (listes, colonnes, notes, ligne de source) tiennent dans un cadre centré de 1 232 px au plus, marges intérieures de 16 px par côté comprises, soit 1 200 px utiles au maximum ; dès 960 px, 48 px entre les colonnes de groupes. À largeur d'écran identique, les bords gauche et droit des contenus coïncident dans les huit onglets.

- Les titres de groupe suivent le titre « Le diagnostic » d'Énergie : même graisse, même espacement.
- Les lignes de données suivent « Le diagnostic » : libellé à gauche, valeur en gras à droite, détail en petit dessous, un filet entre les lignes.
- Les listes interactives gardent le style de la liste numérotée d'Énergie, son surlignage et ses explications : le numéro commence au bord du groupe, la valeur finit au bord opposé, l'explication commence sous son libellé.
- Références garde son tableau à trois colonnes « Ce que c'est », « Référence », « Registre », avec les mêmes filets et espacements que les lignes du diagnostic, chaque cellule alignée à gauche sous son en-tête.
- Sous 960 px, les groupes s'empilent dans l'ordre de chaque rubrique, sur la même largeur utile.

### Grand écran (960 px et plus)

- Le dessin va d'un bord à l'autre de la fenêtre ; ses légendes, la bande et les textes tiennent dans 1 200 px, centrés.
- Une **légende** est un bouton blanc au contour encre, qui porte un nom et une valeur, relié par un trait à un point du dessin. La légende choisie devient encre à texte blanc, son trait et son point deviennent rouges. Les traits et les points ont un liseré blanc pour rester lisibles sur le sol.
- Sous le dessin, une **bande encre** montre le nom de la légende choisie, sa valeur en grand et son explication.
- Sous la bande, les **colonnes** blanches, avec un titre chacune, puis la ligne de source repliée.

### Téléphone (moins de 960 px)

- Les légendes deviennent des pastilles numérotées sur le dessin, et une **liste numérotée** sous lui : chaque ligne est un bouton avec le nom et la valeur. La ligne choisie a un fond grisé et montre son explication. Toucher une pastille choisit la ligne du même numéro. Il n'y a pas de bande.
- Les colonnes s'empilent sous la liste, dans le même ordre, puis la source.

### Les cadrages

- Un dessin a deux cadrages, grand écran et téléphone, chacun avec sa hauteur fixe et ses points. Il ne se déforme jamais. Sur grand écran, il est centré dans 1 200 px au plus ; seuls le ciel, l'herbe et le sol s'étirent jusqu'aux bords de la fenêtre.
- Un point du dessin est donné en part de la largeur du cadre, de 0 à 1, et en pixels depuis le haut. Au téléphone, la pastille d'un point hors du cadre se pose au bord.

### Le choix

- Une seule légende est choisie. À l'ouverture, c'est la première, sauf si la spec en nomme une autre ; c'est la même à toutes les largeurs.
- Appuyer sur la légende déjà choisie ne change rien.
- Le choix est gardé quand on change d'onglet ou de largeur, et quand des données arrivent, tant que sa légende existe. Il n'est ni dans l'adresse de la page, ni gardé au rechargement.
- Toute légende a une explication, même quand la valeur manque.

### Accessibilité

- Les légendes disent si elles sont enfoncées, suivent l'ordre de lecture et s'activent au clavier. Un changement de choix fait par la personne est annoncé ; l'arrivée de données ne l'est pas.
- Le dessin est masqué aux lecteurs d'écran : tout ce qu'il dit est dans les légendes et les textes. Les pastilles ne sont pas des arrêts de tabulation, la liste en tient lieu.
- Le titre de la rubrique reste, pour les lecteurs d'écran seulement.
- Aucun dessin ne bouge ni ne s'anime.
- Aucune légende n'en recouvre une autre à 960, 1 280 et 1 600 px de large, avec les textes les plus longs ; rien ne déborde à 360 px.

### Maison ou immeuble

Le bâtiment dessiné est un **immeuble** à toit plat pour une adresse d'immeuble (voir [« Quel DPE est affiché »](fonctionnalites/fiche-habitation.md#quel-dpe-est-affiché)), et une **maison** dans tous les autres cas. La phrase de l'en-tête, le nom du premier onglet et tous les dessins suivent cette même règle. Le dessin n'imite ni la forme ni la taille du vrai bâtiment, sauf mention contraire, et le texte le dit quand on pourrait s'y tromper.

Dans un immeuble ouvert, une case est un logement. Il y en a autant que la phrase de l'en-tête en annonce ; quand elle n'en annonce pas, quatre par niveau, ou le nombre d'appartements diagnostiqués s'il est plus grand ; 80 au plus. Les niveaux sont ceux du bâtiment ; inconnus, le dessin les choisit d'après les cases, ou en prend quatre si le nombre de logements est inconnu aussi.

## Langage visuel

### Couleurs

Le site n'a qu'un thème, clair. Les couleurs sont des tokens de `apps/web/src/app/globals.css` :

| Token              | Valeur    | Usage                                                   |
| ------------------ | --------- | ------------------------------------------------------- |
| `--background`     | `#f3f7f8` | fond de page                                            |
| `--surface-raised` | `#ffffff` | sections, panneau, légendes                             |
| `--surface-sunken` | `#e6eef1` | zones secondaires, ligne choisie                        |
| `--foreground`     | `#1c2b30` | texte, liens, boutons pleins, traits des dessins        |
| `--muted`          | `#55666c` | texte secondaire, sources ; jamais posé sur le ciel     |
| `--border`         | `#c9d2d5` | séparateurs                                             |
| `--accent`         | `#a8321f` | choix en cours, focus, petits titres, triangle d'alerte |
| `--sky`            | `#c5e2ea` | en-tête commun, ciel des dessins                        |

Les dessins ont leurs propres tokens : herbe `#4e7f45`, sols `#b9804a`, `#8e5a33` et `#6e4426`, eau `#5fa3bf`, mur en coupe `#8c9aa0`, façade `#f4e7cf`, isolant `#e5c583`, toit `#c8402a`.

Les étiquettes énergie et climat gardent leurs couleurs officielles (`src/lib/energy-labels.ts`), sauf le jaune du D, adouci en `#f1e283`. La lettre est toujours écrite.

### Typographie

Bricolage Grotesque, en trois graisses : 800 pour la marque, les titres, les valeurs en grand et les lettres d'étiquette ; 600 pour les boutons, les liens d'action, l'onglet choisi et les titres de groupe ; 400 pour le reste. Les chiffres clés sont en chiffres tabulaires.

### Formes

- Les onglets, les deux boutons « Les maisons » et « Les quartiers » et les légendes courtes du premier onglet sont des pilules ; les autres boutons et les légendes sont des rectangles arrondis.
- Un bouton principal est plein, encre à texte blanc ; un bouton secondaire est blanc au contour encre ; un bouton discret n'a ni fond ni contour.
- Un lien est en encre, souligné dans un texte. Une action est un bouton, une navigation est un lien, même présenté en bouton.

### Composants

Chaque composant existe une fois dans `src/components`, avec ses stories, avant qu'une page s'en serve. Les composants sont à plat dans ce dossier : le test des stories ne lit pas les sous-dossiers. Ce test refuse aussi une story sans texte : celle d'un dessin seul l'accompagne d'une courte phrase visible qui dit ce qu'il montre.

## Règles qui ne changent pas

Les principes de `vision.md` restent prioritaires sur ce document : chaque donnée garde sa source et sa date, une absence est dite, les sigles sont expliqués, tout se fait au clavier et rien ne repose sur la seule couleur.
