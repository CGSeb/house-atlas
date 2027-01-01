# 0008 · Compter tous les DPE, sans dédoublonnage

Statut : acceptée
Date : 2026-11-18

## Contexte

Les statistiques d'un quartier reposent sur les DPE publiés par l'ADEME. Un même logement peut avoir plusieurs DPE, mais rien ne l'identifie : un DPE donne une adresse, parfois un bâtiment, jamais un logement.

## Décision

- Tous les DPE publiés comptent dans les statistiques, logements neufs compris, sans dédoublonnage.
- Un DPE est placé au point de son bâtiment s'il en a un, sinon au point de son adresse ; sans l'un ni l'autre, il ne compte nulle part.
- Chaque chiffre dit sur combien de DPE il repose.
- Seuls les DPE de la méthode en vigueur depuis juillet 2021 sont repris ; un DPE remplacé par un plus récent est retiré.

## Options écartées

- **Un DPE par adresse** : un immeuble de 40 logements pèserait autant qu'une maison.
- **Un DPE par bâtiment** : même problème, et les DPE sans bâtiment disparaîtraient.

## Conséquences

- Un logement diagnostiqué deux fois pèse deux fois. C'est accepté : l'écart reste faible devant l'effet des immeubles.
- Sur la carte, la couleur d'un bâtiment ne vient que des DPE rattachés à ce bâtiment.
