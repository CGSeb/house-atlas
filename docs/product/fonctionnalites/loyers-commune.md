# Loyers de la commune

Sur la fiche d'un quartier, je connais l'ordre de grandeur des loyers de sa commune, à côté des prix de vente, et je sais si cette estimation est fiable.

## Le bloc « Loyers de la commune »

- Le bloc suit le bloc « Prix de vente » sur la [page du quartier](page-quartier.md). Le panneau de la carte reprend en chiffres le loyer estimé au m² d'un appartement ; l'en-tête de la page du quartier, celui d'une maison (« Loyer maison (commune) ») ; le bloc Quartier de la [fiche habitation](fiche-habitation.md), ceux d'un appartement puis d'une maison (« Loyer appartement (commune) », « Loyer maison (commune) »). Son titre nomme la commune : « Loyers de la commune : Balma ». Tous les quartiers d'une commune montrent donc les mêmes loyers : la source ne descend pas plus bas.
- Il donne le loyer estimé au m² d'un appartement, puis d'une maison, avec sa fourchette : « Appartement : 13,5 €/m² charges comprises (entre 11,7 et 15,6 €/m²) ». Les montants sont arrondis au dixième d'euro.
- Sous le titre : « Loyer d'annonce estimé pour un logement non meublé mis en location au 3e trimestre 2025 : ce n'est pas le loyer moyen des locataires en place. Dans 95 % des cas, le loyer réel du logement type est dans la fourchette indiquée. »
- Le logement type est un appartement de 52 m² ou une maison de 92 m².
- Le bloc finit par « Source : Estimations ANIL, à partir des données du Groupe SeLoger et de leboncoin (carte des loyers 2025, ministère du Logement), données récupérées le <date> ». C'est la mention que l'ANIL exige.

## Échelle et fiabilité

Sous la ligne d'un type de bien, deux messages peuvent s'ajouter, dans cet ordre :

1. **Échelle** : quand la commune n'a pas assez d'annonces, l'ANIL l'estime avec des communes voisines comparables. Le bloc ajoute alors « Estimé avec des communes voisines comparables, faute d'annonces suffisantes dans la commune. »
2. **Fiabilité** : selon les critères de l'ANIL, une estimation est fragile quand la commune a moins de 30 annonces, ou quand le modèle explique mal les loyers observés. Le bloc ajoute « Estimation peu fiable : peu d'annonces dans cette commune. » ou « Estimation peu fiable : le modèle explique mal les loyers observés. » Si les deux sont vrais, seul le premier s'affiche.

## Messages

| Situation                                                     | Ce qui s'affiche                                                      |
| ------------------------------------------------------------- | --------------------------------------------------------------------- |
| Commune absente de la carte des loyers                        | « Aucune estimation de loyer pour cette commune. »                    |
| Commune estimée pour un seul type de bien                     | « Appartement : aucune estimation » ou « Maison : aucune estimation » |
| Les loyers ne répondent pas, mais le reste de la fiche répond | « Les loyers de cette commune sont indisponibles pour le moment. »    |

## Limites

- Pas de loyer par nombre de pièces, ni à l'échelle du quartier.
- Pas d'évolution des loyers : l'ANIL dit ses millésimes non comparables.
- Pas de rendement locatif ni de comparaison chiffrée entre loyers et prix.
- Pas de loyers dessinés sur la carte. La fiche habitation ne montre que les loyers d'un appartement et d'une maison dans la commune, dans son bloc Quartier.
