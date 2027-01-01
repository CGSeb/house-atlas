# Recherche d'adresse

Je tape une adresse et j'arrive au bon endroit, sans connaître ses coordonnées.

## Comportement

- Le champ « Rechercher une adresse » est dans l'en-tête commun (voir [Interface commune](interface-commune.md)), sauf sur l'[accueil](accueil.md), où il est en grand au milieu de la page, avec son libellé visible au-dessus et le bouton « Ouvrir la maison », qui ouvre la fiche de la première suggestion affichée.
- Sur la [fiche habitation](fiche-habitation.md) chargée, la loupe ouvre la recherche dans l'en-tête, à toutes les largeurs : le titre et le résumé éventuel sont masqués, le champ « Rechercher une adresse » apparaît vide et reçoit le focus. Les suggestions et les messages s'affichent juste sous le champ, sans pousser la fiche ; le choix d'une suggestion ouvre la fiche de l'adresse. Annuler (la croix, Échap, un clic ou un toucher en dehors, ou un focus porté sur un autre élément de la fiche) referme la recherche, efface la saisie et rend le titre et le résumé. Le champ repart vide à chaque ouverture, même si une recherche avait été commencée dans l'en-tête commun.
- Des suggestions apparaissent à partir de 3 caractères. Elles se parcourent au clavier.
- Sur la carte, choisir une suggestion centre la carte sur l'adresse et met à jour la position dans l'adresse de la page.
  - Si l'adresse appartient à un bâtiment, le panneau de ce bâtiment s'ouvre, avec un lien « Ouvrir la fiche ».
  - Une adresse sans bâtiment ouvre un panneau « Adresse sélectionnée », avec le même lien.
- Sur toute autre page, choisir une suggestion ouvre la [fiche de l'adresse](fiche-habitation.md).
- Cliquer un bâtiment sur la carte écrit sa première adresse dans le champ, suivie du nombre de ses autres adresses (« +2 adresses »). Un bâtiment sans adresse vide le champ.

## Messages

| Situation                | Ce qui s'affiche                                      |
| ------------------------ | ----------------------------------------------------- |
| Aucune adresse ne répond | « Aucune adresse trouvée »                            |
| Le service ne répond pas | Un message compréhensible ; la carte reste utilisable |

## Limites

- Seules les adresses du territoire couvert sont trouvées.
- On ne peut pas chercher par nom de personne, et on ne le pourra jamais.
