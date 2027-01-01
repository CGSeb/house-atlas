# 0018 · Le nom officiel d'un monument historique peut être affiché

Statut : acceptée
Date : 2026-12-18

## Contexte

L'[ADR 0010](0010-aucune-personne-aucune-indexation.md) ne nomme aucune personne, et demande à une fonctionnalité qui voudrait afficher un nom de montrer d'abord qu'il ne désigne pas une personne. La fiche d'habitation va dire si le bâtiment est un monument historique ou s'il est aux abords d'un monument, pour savoir quoi vérifier avant des travaux. La BDNB donne pour cela le nom du monument, repris de la base Mérimée du ministère de la Culture. Ce nom contient parfois un nom de famille : « Hôtel d'Olmières », « Château de Thégra ».

## Décision

Le nom officiel d'un monument historique peut être affiché. Publié par l'État, il désigne un édifice, pas une personne : un nom de famille y est celui de l'édifice.

- La fiche montre ce nom tel que la source le publie, espaces superflus retirés, sans le corriger ni le compléter.
- Elle n'en dit rien de plus : ni l'histoire de la famille, ni un lien entre ce nom et les occupants ou les propriétaires du bâtiment.
- Le reste de l'ADR 0010 ne change pas : aucune autre source ne nomme une personne, et les pages ne sont pas indexées.

## Options écartées

- **Ne pas nommer le monument** : « aux abords d'un monument historique » sans dire lequel ne permet pas de savoir à quel édifice s'adresse l'avis de l'architecte des Bâtiments de France, ni de vérifier l'information.
- **Écarter les noms qui contiennent un nom de famille** : il n'y a pas de moyen fiable de les reconnaître, et ils désignent l'édifice comme les autres.

## Conséquences

- Les données de la fiche peuvent contenir un nom propre de famille, mais seulement comme nom d'un monument publié par l'État.
- La source écrit souvent ces noms tout en minuscules, parfois vaguement (« Immeuble ») : la fiche les montre tels quels.
- Un autre nom (un lieu-dit, un commerce, un syndic) relève toujours de l'ADR 0010.
