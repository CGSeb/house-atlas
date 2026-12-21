# 0024 · Le niveau de vie vient des fichiers Filosofi de l'Insee

Statut : acceptée
Date : 2026-12-21

## Contexte

La page quartier et la page commune doivent dire le niveau de vie des habitants et le situer par rapport à la commune et à la France. L'Insee publie ce chiffre deux fois : à l'échelle des IRIS (quartiers) et à celle des communes, dans les fichiers Filosofi 2021 (revenu disponible après impôts et prestations sociales). D'autres échelles existent, comme les carreaux de 200 m, mais une partie de leurs valeurs est estimée et leurs contours débordent des quartiers. L'ADR 0015 fait de la commune l'union de ses IRIS : ses chiffres se lisent dans celle de ses quartiers.

## Décision

- Le niveau de vie du quartier vient du fichier des IRIS ; celui de la commune se lit à la commune, dans le fichier des communes, par exception à l'ADR 0015 : une médiane ne s'additionne pas, elle ne se moyenne pas non plus.
- Les carreaux de 200 m ne sont pas une source : une partie de leurs valeurs est estimée et elles débordent des quartiers.
- Le quartier, la commune et la France portent toujours la même année (2021), même si un chiffre communal plus récent existe : la comparaison reste celle d'une même année.
- Le taux de pauvreté n'est ni chargé ni montré : il stigmatiserait un quartier. Seul le niveau de vie, avec son premier et son troisième quartile, est chargé.

## Options écartées

- **Carreaux de 200 m** : une couverture continue, mais des valeurs en partie estimées et un contour qui déborde du quartier, à rebours de l'ADR 0006.
- **Chiffre de la commune calculé depuis ses IRIS** (règle de l'ADR 0015) : une médiane n'est ni additive ni sommable ; le fichier des communes donne le vrai chiffre communal.
- **Chiffres 2023 à la commune seule** : la France et les quartiers resteraient à 2021 ; la comparaison entre les trois échelles perdrait son sens.
- **Taux de pauvreté** : une donnée sensible qui réduirrait un quartier à sa précarité.

## Conséquences

- Une commune non découpée porte deux fois la même valeur : à son code et à celui de son unique IRIS, pour que le quartier et la commune la lisent chacun chez eux.
- Les zones que l'Insee ne publie pas (`ns`, `nd`, `s`) restent vides ; l'API dit `null`, jamais zéro.
- Un millésime plus récent, publié seulement à la commune, ne sera pas lu tant que cette décision tient : elle se rouvre par un nouvel ADR.
