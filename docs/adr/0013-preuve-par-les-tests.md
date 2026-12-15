# 0013 · Prouver par les tests, et une petite suite sur la vraie carte

Statut : acceptée
Date : 2026-12-15

## Contexte

L'[ADR 0011](0011-preuve-dans-l-application-reelle.md) faisait rejouer toutes les fiches de vérification par la CI. Chaque fiche relance toute l'application : base, données pilotes, build, API, front, serveur de tuiles et navigateur. Le rejeu prend environ 8 min 40 en CI, contre 1 min 40 pour tout le reste des vérifications. Pour une fiche mesurée, 85 % du temps sert à relancer l'application et 15 % aux vérifications elles-mêmes. La plupart des vérifications des fiches (réponses de l'API, requêtes en base, textes affichés) peuvent être faites par des tests ordinaires. Seule la vraie carte (rendu MapLibre, tuiles servies par Martin, build de production) a besoin d'un navigateur. La carte va être réduite, avec les informations dans un panneau à côté : les fiches actuelles ne vaudront plus.

## Décision

Chaque comportement visible est prouvé par un test qui l'affirme. Un petit ensemble de tests dans un navigateur, sur la vraie carte, couvre seulement ce qu'aucun autre test ne voit.

- Ce que l'utilisateur voit (textes, états du panneau, erreurs) est prouvé par des tests du front ; les chiffres, par des tests de l'API sur une vraie base PostGIS, recoupés avec le territoire pilote.
- Un test dans un navigateur n'existe que si le comportement passe par la vraie carte, les tuiles, le build de production ou le branchement réel entre le front, l'API et les tuiles. Les cas sont choisis un par un, sans nombre fixé à l'avance.
- Ces tests partagent une seule application lancée, et tournent en CI dans un job à part, en parallèle des autres vérifications.
- En attendant cette suite, le rejeu des fiches est en pause : la CI ne les rejoue que sur demande, et les agents ne les mettent plus à jour. La skill `verify-house-atlas` reste disponible pour regarder un changement dans l'application réelle.
- Les tests de l'API tournent toujours sur une vraie base PostGIS, jamais sur une base simulée.

## Options écartées

- **Garder le rejeu de toutes les fiches** : la CI attend surtout des relances de l'application, et les fiches devraient toutes être réécrites pour la nouvelle mise en page.
- **Des tests seuls, sans navigateur** : les tests du front remplacent MapLibre par un faux ; rien ne prouverait que la carte se dessine ni qu'un clic sélectionne le bon bâtiment.

## Conséquences

- La CI attend la durée du job le plus long, plutôt que la somme d'une relance par fiche.
- Les tests comptent pour la couverture du code modifié ; les fiches ne comptaient pas.
- Pendant la pause, plus rien ne vérifie la vraie carte : la suite dans le navigateur arrive avec la refonte de la carte, pas après.
- Une pull request ne contient plus de captures d'écran produites automatiquement ; un agent peut toujours en joindre avec la skill.
