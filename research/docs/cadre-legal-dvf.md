# Cadre légal de la réutilisation de DVF

Recherche du 20/11/2026, faite pour la spec 004 (prix du quartier). Ce n'est pas un avis juridique : il reste à en obtenir un avant l'ouverture publique.

## Ce que disent les textes

- **Loi** : l'article L. 112 A du Livre des procédures fiscales (loi ESSOC du 10/08/2018) rend « librement accessibles au public » les valeurs foncières des mutations des cinq dernières années, « afin de concourir à la transparence des marchés fonciers et immobiliers ».
- **Décret** : l'article R*112 A-1 (décret n° 2018-1350 du 28/12/2018) liste les champs publiés pour chaque mutation : date et nature, prix, adresse, références cadastrales, surfaces, type de local, nombre de pièces.
- **Deux interdictions** : l'article R*112 A-3 impose aux conditions d'utilisation que les traitements ne puissent « avoir ni pour objet ni pour effet de permettre la réidentification des personnes concernées », et que les informations ne puissent « faire l'objet d'une indexation sur les moteurs de recherche en ligne ».
- **CGU de la DGFiP** :
  - DVF contient des données personnelles, même sans nom.
  - La réutilisation n'est autorisée que pour la transparence du marché.
  - Les traitements « ne doivent pas aboutir à un degré d'identification des personnes concernées plus important que celui caractérisant le jeu de données mis à disposition ».
  - La consultation doit « résulter d'une démarche volontaire des internautes » : robots.txt ou captcha, par exemple.
  - Le RGPD s'applique : information des personnes, droits d'accès, de rectification, d'effacement, de limitation et d'opposition, et une durée de conservation à fixer.
- **CNIL** : aucune déclaration n'est nécessaire, mais les usages doivent être conformes au RGPD et peuvent être contrôlés (fiche 2 du groupe national DVF).

## Ce qu'on en tire

- **Aucun seuil n'est imposé à DVF.** Le seuil de 11 vient de la règle de diffusion des données fiscales de la DGFiP et de l'Insee : aucune case d'un tableau de moins de 11 ménages, règle approuvée par la CNIL le 27/05/1997. Elle protège des fichiers couverts par le secret fiscal, pas un fichier que la loi publie vente par vente.
- **Afficher des ventes individuelles est permis**, comme le fait l'application DVF d'Etalab, si :
  - les pages et les réponses de l'API qui les montrent ne sont pas indexées ;
  - le site ne les relie pas à une donnée qui identifie mieux que DVF seul. Rattacher une vente à un logement, à un DPE ou à une fiche d'habitation précise est le risque propre à House Atlas ;
  - une page de confidentialité informe les personnes et dit comment exercer leurs droits ;
  - les ventes de plus de 5 ans sont supprimées à chaque mise à jour.
- **Décision du 20/11/2026** : la spec 004 garde des agrégats avec un seuil de 5 ventes, pour la fiabilité du chiffre. Les ventes individuelles feront l'objet d'une spec à part.

## Sources

- [Conditions générales d'utilisation de DVF (DGFiP)](https://static.data.gouv.fr/resources/demandes-de-valeurs-foncieres/20201026-172435/conditions-generales-dutilisation-20201016.pdf)
- [Article R*112 A-3 du LPF (Légifrance)](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000038001715)
- [Groupe national DVF, fiche 2 « Respecter le cadre légal »](https://www.groupe-dvf.fr/wp-content/uploads/2019/09/DVF-2-Respecter-le-cadre-l%C3%A9gal_2019-09-17.pdf)
- [Jeu de données DVF sur data.gouv.fr](https://www.data.gouv.fr/datasets/demandes-de-valeurs-foncieres)
- [Insee, règles de secret des données fiscales (2014)](https://www.insee.fr/fr/statistiques/fichier/2387517/sms-240614-nicolas.pdf)
