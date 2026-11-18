# 001 · Recherche d'adresse

Statut : prêt
Dépend de : rien

## Objectif utilisateur

Je tape une adresse et j'arrive sur le bon endroit de la carte, sans connaître ses coordonnées.

## Critères d'acceptation

- [ ] Un champ de recherche accessible, nommé « Rechercher une adresse », est visible sur la page d'accueil.
- [ ] Des suggestions apparaissent à partir de 3 caractères et se parcourent au clavier.
- [ ] Choisir une suggestion centre la carte sur l'adresse et met à jour la position dans l'URL.
- [ ] Une recherche sans résultat affiche « Aucune adresse trouvée ».
- [ ] Une erreur de l'API affiche un message compréhensible et laisse la carte utilisable.

## Données

Table `address` du territoire pilote, lue par une nouvelle fonctionnalité de l'API. Le contrat de réponse est défini dans `packages/shared`.

## Preuve attendue

Une fiche `verify` sur `--dataset pilot` : recherche d'une adresse de Balma, choix au clavier, position vérifiée, cas sans résultat et `expect-accessible`.

## Hors périmètre

Le géocodage hors du territoire chargé et la recherche par nom de personne, qui ne doit jamais exister.
