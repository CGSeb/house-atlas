# 0022 · L'accès à internet vient de l'ARCEP, rattaché par l'identifiant BAN

Statut : acceptée
Date : 2026-12-18

## Contexte

La fiche habitation va dire si la fibre est disponible à l'adresse, avec quels autres accès à internet (câble, cuivre, radio, 4G fixe, satellite), à quel débit et chez quels opérateurs. L'ARCEP publie ces données chaque trimestre dans « Ma connexion internet », sous Licence Ouverte 2.0 : un fichier des immeubles et un fichier d'éligibilité par département, et la liste des opérateurs déclarés. L'identifiant d'un immeuble change à chaque trimestre.

Chaque immeuble de l'ARCEP porte une adresse, dont la source est indiquée : la BAN, ou une autre base (celle des opérateurs de fibre, par exemple). L'[ADR 0007](0007-identifiants-nationaux.md) fait de l'identifiant BAN la clé des adresses. L'[ADR 0010](0010-aucune-personne-aucune-indexation.md) interdit de nommer une personne, et demande à une fonctionnalité qui affiche un nom de montrer d'abord qu'il ne désigne pas une personne.

## Décision

L'ARCEP est la source de l'accès à internet d'une adresse. Elle est lue par fichier départemental, à un millésime fixe (2026_T3 aujourd'hui), choisi dans le code.

- Un immeuble de l'ARCEP est rattaché à une adresse seulement quand son adresse vient de la BAN et que son identifiant est celui d'une adresse du territoire. Jamais par la position, ni par le texte de l'adresse.
- Le nom des opérateurs peut être affiché : ce sont des opérateurs déclarés, dont l'ARCEP publie la liste, et ils ne désignent aucune personne liée à l'adresse. Ils sont toujours rangés par ordre alphabétique, jamais par part de marché ni par débit, pour ne mettre aucun opérateur en avant.

## Options écartées

- **Rattacher par la position de l'immeuble** : un immeuble près d'une limite de parcelle serait rattaché à l'adresse voisine, et une fiche dirait à tort qu'une adresse a la fibre.
- **Rattacher par le texte de l'adresse** : les noms de voie s'écrivent de plusieurs façons, et un rapprochement approché produit des erreurs qu'on ne voit pas.
- **Lire le millésime le plus récent à chaque extraction** : l'extrait du territoire pilote ne serait plus reproductible, et un changement de format de l'ARCEP casserait le pipeline sans prévenir.

## Conséquences

- Environ 5 % des adresses du pilote (267 sur 5 107) et 9 % de celles du territoire de Toulouse n'ont pas de réponse : leur immeuble n'est rattaché à aucune adresse de la BAN. Pour elles, la fiche ne peut rien dire, et ne doit pas laisser croire que la fibre est absente.
- Passer à un autre trimestre est un changement du code et de l'extrait, contrôlé par `pnpm data:validate` : la règle `internet-address-has-fibre` arrête un changement de codes de l'ARCEP qui ferait croire à tort que la fibre n'est pas disponible.
- Cet ADR complète l'ADR 0010 sans le modifier.
