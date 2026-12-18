# 0019 · Les logements sociaux d'un bâtiment, à partir de 2

Statut : acceptée
Date : 2026-12-18

## Contexte

La fiche d'habitation va dire combien de logements sociaux compte le bâtiment et si au moins un est accessible aux personnes à mobilité réduite. La BDNB donne ces chiffres par groupe de bâtiments, à partir du répertoire des logements locatifs des bailleurs sociaux (RPLS). Sur le pilote, 36 des 107 groupes qui en ont ne comptent qu'un logement social : ce sont des maisons d'un seul logement. Dire qu'une telle maison est un logement social, c'est dire que le foyer qui vit à l'adresse est locataire d'un bailleur social. L'[ADR 0010](0010-aucune-personne-aucune-indexation.md) interdit qu'une donnée serve à apprendre quelque chose sur un occupant.

## Décision

Un groupe de bâtiments n'a de logements sociaux qu'à partir de 2. En dessous, rien n'est gardé ni signalé.

- Un groupe de moins de 2 logements sociaux, ou dont le nombre est illisible, n'en a aucun : ses colonnes restent vides dans l'extrait et dans la base, comme celles d'un groupe absent du RPLS.
- Rien ne distingue un groupe écarté d'un groupe sans logement social : ni la base, ni la réponse de l'API, ni la fiche.
- Le seuil est comparé au nombre publié, avant tout arrondi : 1,7 logement est écarté.

## Options écartées

- **Tout garder** : la fiche d'une maison louée par un bailleur social dirait que son foyer est locataire social.
- **Garder la ligne et signaler qu'elle est écartée** : le signal dirait la même chose que le chiffre.
- **Un seuil plus haut** : il cacherait les petits immeubles sociaux, sans protéger davantage les foyers d'un groupe entièrement social (voir plus bas).

## Conséquences

- Un groupe de bâtiments entièrement social (58 des 71 groupes gardés sur le pilote) laisse déduire que chacun de ses foyers est locataire social. C'est accepté : la donnée est déjà publique, et un immeuble social se reconnaît sans elle.
- Une maison isolée d'un bailleur social a la même fiche qu'une maison qui n'en est pas une.
- Cet ADR complète l'ADR 0010 sans le modifier.
