# 0023 · Le profil des logements vient du recensement

Statut : acceptée
Date : 2026-12-20

## Contexte

Pour décrire les logements d'un quartier, il faut connaître leur usage, leur type, leurs occupants, leur taille et leur période de construction. Les diagnostics de performance énergétique ne couvrent que les logements diagnostiqués.

## Décision

House Atlas utilise le recensement de l'Insee à l'échelle de l'IRIS pour l'ensemble du profil, y compris l'âge du parc. La répartition par période de construction du millésime 2023 porte sur les résidences principales achevées avant 2021.

Sous 30 résidences principales avant arrondi, House Atlas ne montre aucun chiffre du profil. C'est un choix de fiabilité de House Atlas. L'Insee publie ces données sans seuil.

## Options écartées

Déduire l'âge du parc des seuls DPE donnerait davantage de poids aux logements ayant fait l'objet d'un diagnostic.

## Conséquences

Les estimations de tous les quartiers d'une commune sont additionnées avant d'appliquer le seuil et les arrondis, conformément à [l'ADR 0015](0015-commune-union-des-iris.md). Si un quartier manque, le profil communal est indisponible.
