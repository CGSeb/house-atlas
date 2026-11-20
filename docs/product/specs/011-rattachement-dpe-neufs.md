# 011 · Rattachement des DPE neufs

Statut : prêt
Dépend de : 010
Vérifiée : 2026-11-20

## Objectif utilisateur

Sur la fiche d'une habitation neuve, je vois son DPE même quand l'ADEME n'a pas su géocoder son numéro, du moment que l'adresse existe dans la Base Adresse Nationale.

## Critères d'acceptation

- [ ] Un DPE neuf dont l'`identifiant_ban` ne désigne qu'une voie est rattaché à l'adresse de cette voie qui porte le numéro de son adresse saisie (`adresse_brut`), quand cette adresse est dans l'extrait. Exemple du pilote : les DPE neufs saisis « 77 des pyrénées » s'affichent sur la fiche du 77 Route des Pyrénées à Pechbusque.
- [ ] Un DPE ainsi rattaché se comporte comme tout DPE de son adresse (spec 002 et spec 010) : il peut être le DPE affiché (« DPE de logement neuf du … »), il compte dans « N autres DPE publiés à cette adresse », dans l'année de construction du bloc DPE, sur la carte et ses filtres (spec 005) et dans les statistiques DPE de la fiche quartier (spec 003). La fiche ne signale pas la façon dont il a été rattaché.
- [ ] Un DPE neuf sans numéro saisi, ou dont le numéro n'existe pas sur la voie dans l'extrait, reste sans adresse, comme aujourd'hui.
- [ ] Les DPE neufs déjà rattachés et les DPE de logements existants ne changent pas.

## Données

- **Numéro saisi** : le nombre au début de `adresse_brut` du jeu ADEME `dpe02neuf`, suivi le cas échéant de « bis » ou « ter », avec ou sans espace et quelle que soit la casse (« 17bis », « 3 Bis »). Une adresse saisie qui ne commence pas par un nombre (« Allées de Gramont », « Lieu-dit Reguo Loungo ») n'a pas de numéro.
- **Adresse visée** : l'identifiant de voie de `identifiant_ban` (forme `<commune>_<voie>`) suivi du numéro sur cinq chiffres et du suffixe éventuel, comme les identifiants de la BAN (`31411_0003_00077`, `31044_0324_00017_bis`). Le DPE est rattaché seulement si cet identifiant est une adresse de l'extrait. Le nom de voie saisi n'est pas comparé : il porte des fautes (« Estiennes D'Orves », « Carreroles ») et c'est le géocodage de l'ADEME qui a choisi la voie.
- **Mesure sur le pilote, extraction du 20/11/2026** : 30 des 223 DPE neufs non rattachés trouvent ainsi une adresse (7 adresses, dont 4 avec un bâtiment) ; les DPE neufs rattachés passent de 265 à 295 sur 488.
- **Contrôles** : le garde-fou `new-diagnosis-attachment-does-not-regress` de la spec 010 prend pour référence le nombre de DPE neufs rattachés mesuré par cette extraction (attendu : 295), avec le même minimum de 0,99.

## Preuve attendue

Une recette `verify` sur le 77 Route des Pyrénées à Pechbusque, dont le DPE affiché est un DPE neuf rattaché par son numéro saisi, et sur une adresse avec bâtiment rattachée de la même façon (14 Rue de la Bouscare, Balma), chaque valeur étant recoupée avec `verify db`. Des tests du pipeline sur la lecture du numéro saisi (« 17bis », « 3 Bis », adresse sans numéro) et sur un numéro absent de la voie.

## Hors périmètre

Les DPE neufs qui restent sans adresse ni bâtiment (environ 190 dans le pilote, surtout quatre programmes neufs dont le numéro n'existe pas dans la BAN) : leurs coordonnées ne situent que la rue, ils ne comptent toujours nulle part, ni dans un quartier. La comparaison du nom de voie saisi avec celui de la BAN. Le rattachement par coordonnées à un bâtiment du RNB. Les DPE de logements existants dont l'identifiant BAN ne désigne qu'une voie.
