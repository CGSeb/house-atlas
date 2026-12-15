# 0010 · Ne nommer aucune personne et ne pas indexer les pages

Statut : acceptée
Date : 2026-11-18

## Contexte

Une fiche d'habitation réunit beaucoup d'informations sur une adresse précise. Plusieurs sources contiennent des noms : le syndic d'une copropriété, les commerces et les cabinets de la Base permanente des équipements (souvent au nom d'une personne). Croisées avec une adresse et indexées par un moteur de recherche, ces informations permettraient de retrouver quelqu'un.

## Décision

- Aucune donnée ne sert à identifier ou à retrouver un occupant ou un propriétaire. Le site ne cherche pas par nom de personne.
- Aucune personne n'est nommée : ni propriétaire, ni syndic (même une entreprise), ni commerce, ni cabinet médical. Seuls les établissements scolaires, les arrêts, les gares et les copropriétés (nom d'usage publié) le sont.
- Les pages ne sont pas indexées par défaut. Une page ne peut l'être que si elle ne concerne aucune adresse ni habitation identifiable.

## Options écartées

- **Nommer les commerces** : utile, mais le nom d'un commerce ou d'un cabinet est souvent celui d'une personne, et il n'y a pas de moyen fiable de distinguer les deux.

## Conséquences

- Le site n'attire pas de trafic par les moteurs de recherche sur les fiches d'adresse.
- Une fonctionnalité qui voudrait afficher un nom doit d'abord montrer qu'il ne désigne pas une personne.
