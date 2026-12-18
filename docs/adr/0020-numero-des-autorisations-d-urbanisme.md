# 0020 · Le numéro d'une autorisation d'urbanisme peut être affiché

Statut : acceptée
Date : 2026-12-18

## Contexte

La fiche d'habitation va dire quelles autorisations d'urbanisme (permis de construire, de démolir, d'aménager, déclarations préalables) ont été accordées sur la parcelle de l'adresse depuis 2013. La BDNB les reprend de Sitadel (SDES), avec leur numéro officiel (`PC03104420C0039`), le demandeur (nom, Siren, Siret, catégorie juridique, activité) et le lien entre chaque autorisation et les parcelles. L'[ADR 0010](0010-aucune-personne-aucune-indexation.md) interdit qu'une donnée serve à identifier ou à retrouver un occupant ou un propriétaire.

Le lien d'une autorisation à une parcelle est plus ou moins sûr. La BDNB l'établit par la référence cadastrale, par l'adresse, ou par les deux. Sur le territoire de Toulouse, la surface du terrain déclarée concorde à 10 % près avec celle de la parcelle dans 87 à 97 % des permis de construire reliés par la référence cadastrale, et dans 63 % de ceux reliés par l'adresse à une seule parcelle. Un permis relié par l'adresse à plusieurs parcelles peut l'être à 193 d'entre elles. Dans la ville de Toulouse, aucun permis n'est relié par la référence cadastrale.

## Décision

Le numéro officiel d'une autorisation d'urbanisme peut être affiché : l'État le publie en open data sous Licence Ouverte. Le demandeur n'est jamais lu, stocké ni montré, même quand c'est une entreprise.

- Aucune colonne sur le demandeur n'est lue par le pipeline : ni dans l'extrait, ni dans la base, ni dans l'API.
- Les pages restent non indexées, et le site ne cherche pas par numéro d'autorisation.
- Seuls deux liens entre une autorisation et une parcelle sont gardés : un lien par la référence cadastrale (avec ou sans l'adresse), et un lien par l'adresse quand l'autorisation ne porte que sur une parcelle. Tout autre lien est écarté.

## Options écartées

- **Ne pas afficher le numéro** : il est publié par l'État, et c'est lui qui permet à une personne de retrouver le dossier en mairie ou de le citer.
- **Garder le demandeur quand c'est une entreprise** : comme pour le syndic de l'ADR 0010, le nom d'une entreprise est souvent celui d'une personne, et il n'y a pas de moyen fiable de distinguer les deux.
- **Garder tous les liens par l'adresse** : un permis relié à des dizaines de parcelles apparaîtrait sur des fiches qu'il ne concerne pas.
- **Ne garder que les liens par la référence cadastrale** : la ville de Toulouse n'aurait aucune autorisation.

## Conséquences

- Aucun texte trouvé ne tranche si le numéro d'une autorisation, qui permet de demander en mairie un dossier nominatif, est une donnée personnelle. Un avis juridique est nécessaire avant l'ouverture publique du site, comme pour DVF.
- Les autorisations que la BDNB ne relie à aucune parcelle sont perdues (106 sur 593 sur le pilote, 1 644 sur 8 569 dans la ville de Toulouse), comme celles que la règle des liens écarte (68 sur les 492 reliées du pilote, 3 210 sur 6 931 à Toulouse). Dans la ville de Toulouse, environ 43 % des autorisations sont gardées. Une liste vide ne prouve donc pas qu'il n'y a pas eu d'autorisation.
- Un lien par l'adresse est moins sûr qu'un lien par la référence cadastrale : chaque autorisation garde la nature de son lien, pour que la fiche puisse le dire.
- Cet ADR complète l'ADR 0010 sans le modifier.
