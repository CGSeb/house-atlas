# 001 · Recherche d'adresse

Statut : fait
Dépend de : rien

## Objectif utilisateur

Je tape une adresse et j'arrive sur le bon endroit de la carte, sans connaître ses coordonnées.

## Critères d'acceptation

- [x] Un champ de recherche accessible, nommé « Rechercher une adresse », est visible sur la page d'accueil.
- [x] Des suggestions apparaissent à partir de 3 caractères et se parcourent au clavier.
- [x] Choisir une suggestion centre la carte sur l'adresse et met à jour la position dans l'URL.
- [x] Choisir une adresse qui appartient à un bâtiment ouvre le panneau de ce bâtiment ; une adresse sans bâtiment ferme le panneau.
- [x] Cliquer un bâtiment écrit sa première adresse dans le champ, suivie du nombre d'autres adresses (« +2 adresses ») ; un bâtiment sans adresse vide le champ.
- [x] Une recherche sans résultat affiche « Aucune adresse trouvée ».
- [x] Une erreur de l'API affiche un message compréhensible et laisse la carte utilisable.

## Données

Tables `address` et `building_address` du territoire pilote, lues par l'API (recherche, et adresses d'un bâtiment). Le contrat de réponse est défini dans `packages/shared`.

## Preuve attendue

Une fiche `verify` sur `--dataset pilot` : recherche d'une adresse de Balma, choix au clavier, position vérifiée, panneau du bâtiment ouvert, clic sur un bâtiment qui remplit le champ, cas sans résultat et `expect-accessible`.

## Hors périmètre

Le géocodage hors du territoire chargé et la recherche par nom de personne, qui ne doit jamais exister.
