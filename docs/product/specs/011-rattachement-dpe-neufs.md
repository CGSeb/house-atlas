# 011 · Rattachement des DPE neufs

Statut : fait
Dépend de : 010
Vérifiée : 2026-11-20

## Objectif utilisateur

Sur la fiche d'une habitation neuve, je vois son DPE même quand l'ADEME n'a pas su géocoder son numéro, du moment que l'adresse existe dans la Base Adresse Nationale.

## Critères d'acceptation

- [x] Un DPE neuf dont l'`identifiant_ban` ne désigne qu'une voie est rattaché à l'adresse de cette voie qui porte le numéro de son adresse saisie (`adresse_brut`), quand cette adresse est dans l'extrait et que l'adresse saisie nomme bien la voie. Exemple du pilote : les DPE neufs saisis « 77 des pyrénées » s'affichent sur la fiche du 77 Route des Pyrénées à Pechbusque.
- [x] Un DPE ainsi rattaché se comporte comme tout DPE de son adresse (spec 002 et spec 010) : il peut être le DPE affiché (« DPE de logement neuf du … »), il compte dans « N autres DPE publiés à cette adresse », dans l'année de construction du bloc DPE et dans les statistiques DPE de la fiche quartier (spec 003), placé au point de son adresse. Comme tout DPE qui n'a qu'une adresse, il n'apparaît pas sur la carte ni dans ses filtres (spec 005), qui lisent les DPE par leur bâtiment. La fiche ne signale pas la façon dont il a été rattaché.
- [x] Un DPE neuf reste sans adresse, comme aujourd'hui, quand son adresse saisie est vide ou ne commence pas par un numéro, quand son `identifiant_ban` est vide, quand le numéro n'existe pas sur la voie dans l'extrait, ou quand l'adresse saisie ne nomme pas la voie (« Allées de Gramont » géocodé par l'ADEME sur la Rue des Antilles).
- [x] Les DPE neufs déjà rattachés et les DPE de logements existants ne changent pas.

## Données

- **Numéro saisi** : le nombre au début de `adresse_brut` du jeu ADEME `dpe02neuf`, suivi le cas échéant d'un suffixe de la BAN : « bis », « ter », « quater » ou une lettre seule, avec ou sans espace et quelle que soit la casse (« 17bis », « 3 Bis », « 12 B », « 12b »). Une lettre suivie d'autres lettres n'est pas un suffixe (« 12 Av Henri Dunant » se lit 12). Un intervalle « 12-14 » prend le premier numéro. Une adresse saisie vide ou qui ne commence pas par un nombre (« Allées de Gramont », « Lieu-dit Reguo Loungo ») n'a pas de numéro.
- **Adresse visée** : l'identifiant de voie de `identifiant_ban` (forme `<commune>_<voie>`) suivi du numéro sur cinq chiffres et du suffixe éventuel en minuscules, comme les identifiants de la BAN (`31411_0003_00077`, `31044_0324_00017_bis`, `31044_0418_00012_b`). Le DPE est rattaché seulement si cet identifiant est une adresse de l'extrait.
- **Voie nommée** : l'ADEME donne parfois une voie fausse, même à un DPE qu'elle dit « non géocodé ». L'adresse saisie nomme la voie quand un mot de 4 lettres ou plus du nom de voie de la BAN, hors son premier mot (le type de voie : « Rue », « Route », « Cami »…), s'y retrouve, sans accents ni casse, à une lettre près (deux pour un mot de 8 lettres ou plus). « 17bis Rue d'Estiennes D'Orves » nomme la Rue d'Estienne d'Orves, « 3 Bis Impasse Las Carreroles » l'Impasse Las Carrerroles ; « Allées de Gramont » ne nomme pas la Rue des Antilles.
- **Mesure sur le pilote, extraction du 20/11/2026** : 30 des 223 DPE neufs non rattachés trouvent ainsi une adresse (7 adresses, dont 4 avec un bâtiment) ; les DPE neufs rattachés passent de 265 à 295 sur 488.
- **Contrôles** : le garde-fou `new-diagnosis-attachment-does-not-regress` de la spec 010 prend pour référence le nombre de DPE neufs rattachés mesuré par cette extraction (attendu : 295), avec le même minimum de 0,99.

## Preuve attendue

Une recette `verify` sur le 77 Route des Pyrénées à Pechbusque, dont le DPE affiché est un DPE neuf rattaché par son numéro saisi, et sur une adresse avec bâtiment rattachée de la même façon (14 Rue de la Bouscare, Balma), chaque valeur étant recoupée avec `verify db`. Des tests du pipeline sur la lecture du numéro saisi (« 17bis », « 3 Bis », « 12 B », « 12 Av … », « 12-14 », adresse vide ou sans numéro), sur un numéro absent de la voie et sur une voie que l'adresse saisie ne nomme pas.

## Hors périmètre

Les DPE neufs qui restent sans adresse ni bâtiment (environ 190 dans le pilote, surtout quatre programmes neufs dont le numéro n'existe pas dans la BAN) : leurs coordonnées ne situent que la rue, ils ne comptent toujours nulle part, ni dans un quartier. La comparaison du nom de voie saisi avec celui de la BAN. Le rattachement par coordonnées à un bâtiment du RNB. Les DPE de logements existants dont l'identifiant BAN ne désigne qu'une voie.
