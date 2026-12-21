# Fonctionnalités

Ce dossier décrit ce que House Atlas fait aujourd'hui, du point de vue de la personne qui l'utilise : ce qu'elle voit, ce qu'elle peut faire, et les règles qui décident de ce qui s'affiche. Il ne parle ni de code, ni de tables, ni d'API : les choix techniques sont dans les [ADRs](../../adr/README.md), la direction produit dans [`vision.md`](../vision.md) et le langage visuel dans [`design.md`](../design.md).

Une page décrit l'état actuel du produit, pas son histoire. Quand une fonctionnalité change, sa page change dans la même pull request. Une fonctionnalité à venir n'a pas de page ici : elle est décrite dans son issue GitHub jusqu'à ce qu'elle soit livrée.

## Pages

| Page                                          | Ce qu'elle couvre                                                                                                                                                     |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Accueil](accueil.md)                         | La page d'accueil : titre et recherche sur la rue dessinée, bande des thèmes et des chiffres du territoire                                                            |
| [Interface commune](interface-commune.md)     | L'en-tête et le pied de page de chaque page, le bandeau d'indisponibilité, l'accessibilité                                                                            |
| [Sources des données](sources.md)             | La page qui présente chaque source des données : producteur, usage, licence et site officiel                                                                          |
| [Recherche d'adresse](recherche-adresse.md)   | Le champ « Rechercher une adresse », ses suggestions et ses messages                                                                                                  |
| [Carte](carte.md)                             | Le panneau à droite de la carte, les bâtiments colorés par DPE, la barre de légende, les filtres, la sélection au clavier                                             |
| [Quartiers](quartiers.md)                     | La vue quartier de la carte et le panneau « Quartier sélectionné »                                                                                                    |
| [Communes](communes.md)                       | Les étiquettes des communes sur la carte, la liste « Communes visibles » et le panneau « Commune sélectionnée »                                                       |
| [Page quartier](page-quartier.md)             | La page d'un quartier : en-tête et tuiles, graphique des prix, loyers, énergie, logements du quartier, niveau de vie, îlot de chaleur, autres quartiers de la commune |
| [Page commune](page-commune.md)               | La page d'une commune : en-tête et tuiles, petite carte, graphique des prix, loyers, énergie, logements de la commune, niveau de vie, ses quartiers et leurs prix     |
| [Prix du quartier](prix-quartier.md)          | Les prix médians de vente au m², leurs seuils et leur masquage                                                                                                        |
| [Loyers de la commune](loyers-commune.md)     | Les loyers d'annonce estimés et leur fiabilité                                                                                                                        |
| [Fiche habitation](fiche-habitation.md)       | La page d'une adresse : résumé et alertes, énergie, bâtiment, copropriété, accès à internet, quartier, références                                                     |
| [Risques de l'adresse](risques-adresse.md)    | Argiles, sismicité, radon, risques recensés, plans de prévention, catastrophes                                                                                        |
| [Services à proximité](services-proximite.md) | Écoles, santé, commerces et transports autour de l'adresse                                                                                                            |

## Territoire couvert

Le site couvre pour l'instant un territoire pilote : les communes de Balma et de Pechbusque, en Haute-Garonne. Les services et les arrêts de transport sont pris jusqu'à 5 km autour, même dans les communes voisines.

## Règles communes à toutes les pages

- **Chaque information nomme sa source** en clair, avec la date à laquelle les données ont été récupérées (« Source : DPE – ADEME, données récupérées le 18/11/2026 »).
- **Une donnée absente est annoncée comme absente**, par une formule propre au champ (« Aucun DPE publié », « Année inconnue »), jamais remplacée par une valeur supposée.
- **Une partie indisponible n'empêche pas le reste de s'afficher** : un bloc qui ne répond pas le dit (« … indisponibles pour le moment ») et la page montre tout le reste.
- **Aucune vente individuelle** n'est montrée : les prix sont toujours des agrégats d'au moins 5 ventes.
- **Aucune personne n'est nommée** : ni occupant, ni propriétaire, ni syndic, ni commerçant ou médecin.
- **Les pages ne sont pas indexées** par les moteurs de recherche.
