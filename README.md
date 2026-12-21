<p align="center">
  <img src="apps/web/public/icon.svg" width="96" height="96" alt="" />
</p>

# House Atlas

**Que sait-on d’une habitation et de son quartier à partir des données publiques françaises ?** House Atlas réunit ces informations autour d’une adresse pour aider les habitants, les acheteurs et les locataires à se faire une idée des lieux avant une visite.

[Découvrir les fonctionnalités](docs/product/fonctionnalites/README.md) · [Installer le projet et développer en local](docs/developpement.md)

![Maquette de la fiche habitation avec une maison dessinée en coupe et ses légendes](docs/product/maquettes/la-coupe/la-maison.png)

## De la maison au quartier

- **Chercher une adresse.** Ouvrez la fiche pour retrouver l’année de construction, le diagnostic de performance énergétique (DPE) disponible et les risques connus. Les légendes de la maison en coupe permettent d’explorer chaque rubrique.
- **Explorer la carte.** Sélectionnez un bâtiment pour consulter sa fiche. En dézoomant, passez à l’échelle des quartiers pour comparer, par exemple, la répartition des classes énergétiques.
- **Situer le bien dans son environnement.** Consultez les services à proximité et les prix de vente du secteur. Les prix sont regroupés par quartier ou par commune, sans afficher les ventes individuelles.

## Territoire pilote

Le projet démarre à **Balma et Pechbusque**, en Haute-Garonne. Les données fournies avec le dépôt couvrent **9 quartiers, 7 186 bâtiments et 4 108 DPE**. Le [guide technique](docs/developpement.md#données-locales) explique aussi comment explorer Toulouse et quatre communes voisines.

## D’où viennent les informations ?

House Atlas croise notamment la Base Adresse Nationale, la Base de données nationale des bâtiments, les diagnostics de performance énergétique et les données de ventes immobilières. Chaque information est accompagnée de sa source. Lorsqu’une donnée manque ou qu’un chiffre est trop incertain, la fiche le signale. Les dessins illustrent les rubriques et ne reproduisent pas les plans réels des logements.

- [Vision du projet](docs/product/vision.md)
- [Décisions d’architecture (ADR) et tickets associés](docs/adr/README.md)
- [Inventaire des sources et de leurs limites](research/docs/recherche-sources-de-donnees.md)
- [Guide technique et commandes de développement](docs/developpement.md)
