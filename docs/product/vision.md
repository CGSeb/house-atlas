# Vision produit

House Atlas rend lisible ce que les données publiques françaises disent d'une habitation et de son quartier : énergie, construction, prix du secteur, risques et services.

## Pour qui

1. **Les particuliers d'abord** : acheteurs, propriétaires, locataires et curieux. Ils cherchent une adresse et veulent comprendre ce qu'ils voient, sans connaître les bases de données.
2. **Les professionnels, bien plus tard** : aucune fonctionnalité dédiée n'est prévue tant que le site grand public n'est pas abouti.

## Le parcours à construire d'abord

Chercher une adresse, la retrouver sur la carte et ouvrir sa fiche. En dézoomant, la carte passe des bâtiments aux quartiers : un clic sur un quartier ouvre sa fiche.

## Principes

- **Dire d'où vient une donnée** : chaque information affichée nomme sa source et, quand c'est utile, sa date.
- **Dire ce qu'on ne sait pas** : une donnée absente est annoncée comme absente, jamais remplacée par une valeur supposée.
- **Parler simplement** : l'interface est en français courant et explique les sigles (DPE, IRIS).
- **Être utilisable par tous** : tout se fait au clavier et ne repose jamais sur la seule couleur. Une exception assumée : en-dessous du zoom 14, les quartiers et les communes se choisissent sur la carte, et le panneau ne donne plus de liste clavier pour eux ; la liste accessible des bâtiments est conservée (voir l’[ADR 0034](../adr/0034-choisir-quartiers-communes-sur-la-carte.md)).

## Règles sur les données

- **Ventes DVF** : pour l'instant, le site ne montre pas de vente individuelle. Les prix sont agrégés au quartier ou à la commune, d'abord sur 5 ans, avec au moins 5 ventes par groupe ; en dessous, il indique que les données sont insuffisantes.
- **Détail par année** : il n'apparaît que si aucune valeur masquée ne peut être retrouvée par calcul à partir du total et des autres années.
- **Origine du seuil** : la loi n'impose aucun seuil à DVF, que l'État publie vente par vente. Le seuil de 5 est un choix de fiabilité : aucun prix affiché n'est celui d'une seule vente. Le 11 des données fiscales (secret statistique de la DGFiP et de l'Insee) ne s'applique pas à DVF. Détail dans `research/docs/cadre-legal-dvf.md`.
- **Ventes individuelles, plus tard** : elles sont permises si elles ne sont pas indexées par les moteurs de recherche, ne permettent pas d'identifier mieux que DVF seul (aucun lien vers un logement ou un DPE précis) et respectent le RGPD (information des personnes, conservation limitée à 5 ans). Une fonctionnalité dédiée les traitera, avec un avis juridique avant l'ouverture publique (voir l'ADR 0005).
- **Lecture des ventes** : seul le module `apps/api/src/neighbourhood-prices` lit la table `property_sale`. `pnpm product` le vérifie.
- **Moteurs de recherche** : les pages ne sont pas indexées par défaut. Une page ne peut l'être que si elle ne concerne aucune adresse ni habitation identifiable.
- **Personnes** : aucune donnée ne sert à identifier ou à retrouver un occupant ou un propriétaire.

## Où trouver quoi

- **Ce que fait le produit aujourd'hui** : la documentation fonctionnelle, dans [`fonctionnalites/`](fonctionnalites/README.md), une page par écran ou par bloc.
- **Pourquoi il est construit ainsi** : les décisions d'architecture, dans [`docs/adr/`](../adr/README.md).
- **L'interface** : la direction de design, dans [`design.md`](design.md).

## Comment travailler une fonctionnalité

La file de travail est celle des issues GitHub portant le label `spec`, numérotées dans leur titre et reliées par « bloqué par ». Le corps de chaque issue est sa spec : l'objectif, les critères d'acceptation, les règles sur les données, la preuve attendue et ce qui reste hors périmètre. Un agent prend la première issue `agent:ready` sans bloqueur ouvert. Elle est terminée quand tous ses critères sont cochés, que `pnpm check` passe, que chaque comportement visible est prouvé par un test qui l'affirme (`pnpm test:browser` en plus pour ce qui passe par la vraie carte) et que la page de `fonctionnalites/` qu'elle touche décrit le nouveau comportement.
