# 016 · Fiche habitation : blocs en cartes

Statut : prêt
Dépend de : 015
Vérifiée : 2026-11-20
Maquette : `docs/product/maquettes/habitation.html` (blocs Énergie, Bâtiment, Services, Risques)

Les specs 001 à 012 citées ici sont livrées : leur comportement est décrit dans `docs/product/fonctionnalites/`, et la correspondance entre numéros et pages est dans `docs/adr/0012-documentation-fonctionnelle.md`.

## Objectif utilisateur

Dans chaque bloc de la fiche, je repère d'un coup d'œil chaque information grâce à une icône et à une valeur mise en avant, au lieu de lire une longue liste de lignes.

## Critères d'acceptation

- [ ] **Énergie** : deux échelles A à G côte à côte (une colonne sur téléphone), « Étiquette énergie » et « Étiquette climat », chaque barre plus longue que la précédente, aux couleurs officielles. La barre du logement est pleine, plus haute, encadrée et marquée « ce logement » ; les autres sont estompées. Chaque échelle a une alternative textuelle (« Étiquette énergie : D, sur une échelle de A à G »). Sans DPE, les échelles laissent la place à « Aucun DPE publié ». Une étiquette absente d'un DPE affiche son échelle sans barre mise en avant, avec « Étiquette non renseignée ».
- [ ] **Énergie**, sous les échelles, des cartes de fait sous le titre « Le diagnostic » : date du DPE, type de logement, surface habitable, année de construction. La carte de la date garde les textes des specs 002, 010 et 011 : « DPE du … », « DPE de logement neuf du … », « DPE du bâtiment », « N autres DPE publiés à cette adresse ».
- [ ] **Bâtiment** : l'avertissement « Ces informations portent sur un ensemble de N bâtiments accolés » devient un encadré en tête de bloc, avec l'identifiant RNB. Les faits de la spec 010 deviennent des cartes sous « Construction » (usage, année avec sa source, murs, toit) et « Dimensions » (niveaux avec leur détail, hauteur, logements). Les textes et les formules d'absence de la spec 010 restent tels quels (« aggloméré (parpaings) et béton », « environ 3 m », « Hauteur non renseignée »).
- [ ] **Services** : une carte par type de lieu de la spec 008, sous les titres Transports, Éducation, Santé, Commerces et services, dans cet ordre. Chaque carte montre une icône, le type, la distance en grand, arrondie comme le dit la spec 008, et une ligne de détail (nom, secteur, nombre à moins de 1 km). Un type sans lieu à moins de 5 km garde la formule de la spec 008, sans distance. Une distance de plus de 1 km est en texte secondaire.
- [ ] **Transports** : l'arrêt, la station et la gare de la spec 008, avec ses règles (la station n'apparaît pas si c'est l'arrêt le plus proche ; elle ne montre que ses lignes de métro et de tram). Chaque ligne est une pastille au nom de la ligne, d'une couleur par mode (métro, tram, téléphérique, bus), avec une icône par mode ; le lecteur d'écran entend le mode et le nom (« Bus 72 », « Métro A »).
- [ ] **Copropriété** : les faits de la spec 010 deviennent des cartes (nom et numéro d'immatriculation, lots, période de construction, syndic, mandat), avec les textes et les formules d'absence de la spec 010. Sans copropriété immatriculée, le bloc garde ses phrases de la spec 010.
- [ ] **Risques** : argiles, sismicité et radon en trois cartes ; la carte argiles prend la couleur d'alerte quand l'exposition est forte. Les risques recensés suivent en liste ; les plans de prévention et les arrêtés de catastrophe naturelle sont repliés sous « Plans de prévention et catastrophes naturelles (N plans, N arrêtés) ».
- [ ] Une couleur par bloc (énergie en vert, bâtiment et copropriété en sarcelle, transports en bleu, éducation en violet, santé en rose, commerces en ambre), en clair et en sombre, avec un contraste d'au moins 4,5:1 pour le texte. La couleur ne porte jamais seule une information : l'icône, le titre et le texte la doublent.
- [ ] Sur téléphone, les cartes passent sur une colonne, l'icône à gauche.

## Données

Celles des specs 002, 007, 008, 010 et 011, sans changement côté API.

## Preuve attendue

Une recette `verify` sur le 18 Rue Floréal, le 7 Rue du Luan (copropriété, 3 bâtiments accolés), une adresse sans DPE et le 77 Route des Pyrénées (DPE neuf de la spec 011), en desktop et en téléphone, avec `expect-accessible`. Les recettes des fiches `dwelling-sheet`, `building-details`, `address-risks` et `nearby-services` sont rejouées et adaptées.

## Hors périmètre

Les seuils en kWh et en kg de CO₂ des étiquettes, que les données du pilote ne donnent pas. Les couleurs officielles des lignes Tisséo. Une carte des services. Les temps de trajet.
