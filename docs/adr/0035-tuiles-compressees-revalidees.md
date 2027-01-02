# 0035 · Servir les tuiles de la carte compressées et revalidées

Statut : acceptée
Date : 2027-01-02

## Contexte

La route `/tiles/{layer}/{z}/{x}/{y}` du front passe chaque tuile de Martin au navigateur sans rien changer : les octets voyageent en clair et le navigateur repart chaque tuile à chaque visite, car la réponse n'annonce aucune façon de la rejouer. Un parcours dense de la carte (Balma à Toulouse) pèse plus d'un mégaoctile de tuiles à froid, et un retour sur la même zone paie deux fois la même donnée. Martin lit les vues PostGIS à jour : une tuile sert déjà la donnée validée, il n'y a rien à mettre en cache côté application sans risquer de montrer une tuile d'avant le dernier chargement.

## Décision

- La route négocie l'encodage d'après l'en-tête `Accept-Encoding` du navigateur : elle demande à Martin des octets non compressés, puis sert la tuile en `gzip` seulement si le navigateur l'accepte et que le corps rétrécit. Quand le navigateur refuse `gzip`, ou que le corps ne rétrécit pas, elle sert les octets tels quels. Elle annonce la variante par `Vary: Accept-Encoding`.
- Chaque tuile 200 non vide porte un validateur (`ETag`) qui nomme sa couche, ses coordonnées et son encodage, et une politique `Cache-Control: private, max-age=0, must-revalidate` : le navigateur peut la garder, mais doit redemander avant de la servir. Une demande conditionnelle dont le validateur correspond reçoit un 304 sans corps.
- Les réponses vides (204, ou un 200 de zéro octet) et les erreurs (404, 502) ne portent ni validateur ni politique de cache, et restent hors de toute variante.
- La route ne conserve rien entre deux demandes : elle redemande toujours à Martin. La première demande après un changement de données montre le contenu validé, qu'une tuile apparaisse ou disparaisse, et une panne du service de tuiles donne un 502 plutôt qu'une ancienne tuile.

## Options écartées

- **Mettre en cache les tuiles dans l'application** : plus rapide, mais elle servirait une tuile d'avant le dernier chargement des données, et dupliquerait le travail de Martin.
- **Un cache de longue durée sans revalidation** : interdit par la spec de #338 ; une tuile gardée un an montrerait une donnée ancienne après un rechargement.
- **Demander la compression à Martin et relayer son corps** : impossible à vérifier sans double encodage, et la comparaison « compresser seulement si le corps rétrécit » demande les deux représentations.
- **`br` plutôt que `gzip`** : la spec de #338 ne demande que `gzip` ; l'ajout de `br` se fera par la même négociation, sans changer la politique de cache.

## Conséquences

- Chaque tuile revisitée coûte une petite demande conditionnelle au lieu de son corps : le navigateur garde la tuile, le serveur confirme qu'elle a changé ou non.
- Le premier affichage après un chargement de données montre la donnée neuve, y compris quand une tuile apparaît ou disparaît.
- Un ajout de couche ou de format de tuile doit passer par la même négociation et le même validateur ; une tuile vide ne doit jamais devenir cacheable.

## Sources

- [Issue #338](https://github.com/CGSeb/house-atlas/issues/338) · Performance · Compresser les tuiles et réutiliser les réponses inchangées
- [ADR 0002](0002-stack-technique.md) · Next.js, NestJS, PostGIS, Drizzle, Martin et DuckDB
- [ADR 0016](0016-territoire-local-toulouse.md) · Un territoire local plus large, hors du dépôt
