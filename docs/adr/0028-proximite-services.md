# 0028 · Chercher les services au-delà des limites communales

Statut : acceptée
Date : 2026-12-21

## Contexte

À Pechbusque, la plupart des services les plus proches se trouvent dans une commune voisine. Filtrer les équipements comme les adresses du pilote fausserait le résultat.

## Décision

L’extrait conserve les équipements et arrêts dans un rayon de 5 km autour des adresses chargées, y compris hors du territoire. La proximité se mesure à vol d’oiseau entre le point de l’adresse et celui du service. Le décompte à moins de 1 km utilise la même mesure.

## Options écartées

Limiter la recherche au code de la commune masquerait des services proches. Convertir la distance en minutes supposerait de connaître le parcours et le mode de déplacement.

## Conséquences

Une commune peut fournir des services sans que ses adresses deviennent consultables. Une absence de résultat se rapporte au rayon de recherche et aux réseaux couverts. L’école la plus proche peut être hors secteur.

## Sources

[#56](https://github.com/CGSeb/house-atlas/issues/56), [#194](https://github.com/CGSeb/house-atlas/issues/194) · [Spec 008 archivée](https://github.com/CGSeb/house-atlas/blob/4f3542a8ed6d09c4095a74193e3fc2436d279a5e/docs/product/specs/008-services-proximite.md)
