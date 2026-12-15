# Direction de design

Ce document est à l'interface ce que `vision.md` est au produit : il fixe l'organisation des écrans et le langage visuel que chaque spec d'interface suit. Il part de l'audit du 20 novembre 2026 (`audit-ux/README.md`) et des maquettes de `maquettes/`, qui en sont la référence visuelle : elles s'ouvrent directement dans un navigateur.

Statut : validée le 20/11/2026 ; l'en-tête commun et les composants sont livrés (voir [Interface commune](fonctionnalites/interface-commune.md)), les specs des issues #73 à #77 mettent en œuvre le reste.

## Intention

House Atlas doit donner l'impression d'un **dossier clair sur une adresse**, pas d'un outil de SIG. On arrive par une adresse, on lit d'abord ce qui compte, et on va dans le détail seulement si on le veut. La carte sert à situer et à comparer, elle ne remplace pas la lecture.

## Les quatre écrans

| Écran            | Rôle                                                       | Maquette                    |
| ---------------- | ---------------------------------------------------------- | --------------------------- |
| Accueil          | Dire ce que fait le site, chercher une adresse             | `maquettes/accueil.html`    |
| Carte            | Situer, parcourir, comparer les quartiers et les bâtiments | `maquettes/carte.html`      |
| Fiche habitation | Tout ce qu'on sait d'une adresse, résumé d'abord           | `maquettes/habitation.html` |
| Fiche quartier   | Le quartier en un coup d'œil, puis prix, loyers, parc      | `maquettes/quartier.html`   |

L'accueil devient une vraie page (`/`) ; la carte passe sur `/carte`. Le quartier a sa page (`/quartiers/<code>`), comme l'habitation.

## Organisation

### En-tête commun

Le nom du site à gauche, la recherche au centre dès qu'on a quitté l'accueil, puis « Carte ». L'état de l'API sort de l'en-tête. Il ne s'affiche que quand quelque chose ne répond pas, sous forme d'un bandeau.

### Carte

- **Un seul panneau latéral** (400 px, à gauche), qui affiche selon le contexte :
  - à l'échelle des quartiers, la liste des quartiers visibles, quand rien n'est sélectionné ;
  - à l'échelle des bâtiments, quand rien n'est sélectionné, le quartier au centre de la carte (« Vous regardez : Le Château », ses prix et ses étiquettes) et l'invitation à cliquer un bâtiment. Il n'y a plus de liste « Bâtiments visibles » à l'écran : un lien d'évitement, visible seulement au clavier, « Parcourir les bâtiments visibles au clavier », l'ouvre pour qui n'utilise pas la souris (voir la [sélection au clavier](fonctionnalites/carte.md#sélection-au-clavier)) ;
  - le résumé de la sélection, avec le bouton « Ouvrir la fiche », quand un quartier ou un bâtiment est sélectionné.
- La liste au clavier nomme les bâtiments par leur adresse ; l'identifiant RNB passe en détail.
- **La légende est une barre compacte** en bas de la carte : l'échelle A à G, cliquable pour filtrer. Les filtres complets s'ouvrent depuis un bouton « Filtres » dans le panneau.
- **Sur téléphone**, le panneau devient une feuille en bas de l'écran, à trois hauteurs : réduite (une ligne de titre), moitié, plein écran. Elle s'ouvre réduite et monte à moitié quand on sélectionne quelque chose. La carte reste visible au-dessus.

### Fiches

- **Un en-tête de fiche** : le titre (adresse ou nom du quartier), la commune et le quartier, les actions (voir sur la carte, copier le lien).
- **Un résumé en tête** : 4 à 6 faits clés en tuiles (étiquette énergie, année, type et surface, prix du quartier…), et les **alertes** au-dessus (exposition forte aux argiles, étiquette F ou G).
- **Sur desktop, deux colonnes** : à gauche, une colonne collante avec une petite carte de situation et le sommaire de la fiche ; à droite, les sections.
- **Les sections dans l'ordre de lecture** : Logement et énergie, Bâtiment, Copropriété, Services, Risques, Quartier, Références (adresse, parcelle, identifiants). Les services passent avant les risques : c'est la vie de tous les jours, et une alerte de risque reste visible dans le résumé. Les identifiants techniques ne sont jamais en tête.
- **Sur téléphone**, une colonne : le résumé, puis le sommaire en onglets qui défilent horizontalement, puis les sections.

## Langage visuel

### Tokens

Les couleurs restent des tokens de `apps/web/src/app/globals.css` ; la refonte en ajoute :

| Token               | Clair     | Sombre    | Usage                                 |
| ------------------- | --------- | --------- | ------------------------------------- |
| `--background`      | `#f6f6f4` | `#0f1011` | fond de page (légèrement teinté)      |
| `--surface-raised`  | `#ffffff` | `#18191b` | sections, panneau, tuiles             |
| `--surface-sunken`  | `#efefec` | `#222326` | tuiles de chiffres, zones secondaires |
| `--foreground`      | `#1b1c1e` | `#ededed` | texte                                 |
| `--muted`           | `#5b5e66` | `#a1a4ab` | texte secondaire, sources             |
| `--border`          | `#e3e3df` | `#33353a` | séparateurs                           |
| `--accent`          | `#1f4fd1` | `#8fb2ff` | liens, sélection, focus               |
| `--warning-surface` | `#fff4e0` | `#3a2a12` | fond d'alerte                         |
| `--warning`         | `#8a4b00` | `#ffc46b` | texte et icône d'alerte               |

Les couleurs des étiquettes DPE restent celles de `src/lib/energy-labels.ts`.

### Typographie

Geist, comme aujourd'hui, sur une échelle de cinq tailles : 32 (titre de page), 20 (titre de section), 16 (texte), 14 (texte secondaire), 12 (sources). Les chiffres clés sont en 28, chiffres tabulaires.

### Composants

Chaque composant existe une fois dans `src/components`, avec sa story, et sert à la fois sur la carte et dans les fiches :

- **Fait** : un libellé et une valeur, sur une ligne en desktop, empilés en mobile.
- **Chiffre clé** : grande valeur, unité, une ligne de contexte (« sur 41 ventes »).
- **Alerte** : fond `--warning-surface`, une icône, une phrase, un lien vers la section.
- **Section** : titre, contenu, puis une ligne « Source » repliée en une ligne (« Source : DPE – ADEME · 20/11/2026 »), qui se déplie en entier.
- **Lieu proche** : une carte par type de service, avec une icône, le type, la distance en grand et une ligne de détail (nom, nombre à moins de 1 km). Une couleur par catégorie (transports, éducation, santé, commerces), toujours doublée par l'icône et le titre de la catégorie. Les lieux à plus de 1 km ont leur distance en gris.
- **Échelle DPE** : les sept barres A à G, de plus en plus longues, dans les couleurs officielles ; celle du logement est pleine, encadrée et marquée « ce logement », les autres sont estompées. Une pour l'énergie, une pour le climat, côte à côte en desktop.
- **Carte de fait** : le même gabarit que le lieu proche (icône, libellé, valeur en grand, détail) pour les faits du DPE et du bâtiment, regroupés sous des titres de catégorie (« Le diagnostic », « Construction », « Dimensions »). Une couleur par section : énergie en vert, bâtiment en sarcelle.
- **Graphique** : au survol, au toucher ou au clavier (une zone focalisable par année), une ligne verticale marque l'année et une infobulle donne la valeur de chaque série et son nombre de ventes, ou « moins de 5 ventes ». Le tableau par année reste disponible sous le graphique.
- **Barre d'étiquettes** : la répartition A à G d'un quartier en une barre horizontale empilée, avec les effectifs en texte.
- **Boutons** : une action est un bouton, une navigation est un lien. « Fermer », « Ouvrir la fiche » et « Voir sur la carte » deviennent des boutons.

## Règles qui ne changent pas

Les principes de `vision.md` restent prioritaires sur ce document : chaque donnée garde sa source et sa date, une absence est dite, les sigles sont expliqués, tout se fait au clavier et rien ne repose sur la seule couleur (une étiquette affiche toujours sa lettre).
