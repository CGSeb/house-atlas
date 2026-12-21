# 0031 · Partager la règle de hauteur entre la carte 3D et son panneau

Statut : acceptée
Date : 2026-12-21

## Contexte

La BDNB peut donner un nombre de niveaux pour plusieurs bâtiments réunis. Dans le pilote, un groupe de 105 bâtiments hauts de 26 à 27 m porte la valeur « 1 niveau ».

## Décision

La carte utilise la hauteur BDNB à partir de 0,5 m. À défaut, elle estime 3 m par niveau si le nombre de niveaux est positif et que le bâtiment est seul dans son groupe. Sinon il reste à plat. Le panneau précise quand la hauteur est estimée.

## Options écartées

Appliquer les niveaux du groupe à chaque bâtiment produirait des hauteurs trompeuses. Enregistrer le résultat du dessin comme hauteur connue ferait perdre son origine.

## Conséquences

Les tuiles portent la hauteur de rendu. L’API fournit séparément la hauteur connue et le nombre de niveaux utilisable. Un zéro de rendu ne devient donc pas une mesure de zéro mètre.

## Sources

[#132](https://github.com/CGSeb/house-atlas/issues/132), [#131](https://github.com/CGSeb/house-atlas/issues/131)
