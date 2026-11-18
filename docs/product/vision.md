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
- **Être utilisable par tous** : tout se fait au clavier et ne repose jamais sur la seule couleur.

## Règles sur les données

- **Ventes DVF** : le site ne montre jamais une vente individuelle. Les prix sont agrégés au quartier ou à la commune, d'abord sur 5 ans, avec au moins 11 ventes par groupe ; en dessous, il indique que les données sont insuffisantes.
- **Détail par année** : il n'apparaît que si aucune valeur masquée ne peut être retrouvée par calcul à partir du total et des autres années.
- **Origine du seuil** : 11 est un choix de prudence, repris du secret statistique de l'Insee et de la doctrine fiscale. Aucun seuil propre à DVF n'a été trouvé ; il reste à faire valider avant l'ouverture publique.
- **Lecture des ventes** : seul le module `apps/api/src/neighbourhood-prices` lit la table `property_sale`. `pnpm product` le vérifie.
- **Moteurs de recherche** : les pages ne sont pas indexées par défaut. Une page ne peut l'être que si elle ne concerne aucune adresse ni habitation identifiable.
- **Personnes** : aucune donnée ne sert à identifier ou à retrouver un occupant ou un propriétaire.

## Comment travailler une fonctionnalité

La file de travail est celle des issues GitHub portant le label `spec`, numérotées dans leur titre et reliées par « bloqué par ». Chaque issue renvoie vers sa spec dans `specs/`, qui détaille le travail. Un agent prend la première issue `agent:ready` sans bloqueur ouvert. Elle est terminée quand tous ses critères sont cochés, que `pnpm check` passe et que sa fiche `verify` est rejouée avec succès.
