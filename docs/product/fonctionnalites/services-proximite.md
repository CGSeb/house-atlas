# Services à proximité

Depuis la fiche d'une habitation, je sais à quelle distance se trouvent les écoles, les soins, les commerces et les transports du quotidien.

## Le bloc « Services à proximité »

Le bloc se trouve sur la [fiche habitation](fiche-habitation.md), juste avant les parcelles. Il a quatre groupes, et chaque groupe une ligne par service, dans cet ordre :

| Groupe                | Lignes                                                      |
| --------------------- | ----------------------------------------------------------- |
| Éducation             | Crèche, École maternelle, École élémentaire, Collège, Lycée |
| Santé                 | Médecin généraliste, Pharmacie, Service d'urgences          |
| Commerces et services | Boulangerie, Commerce alimentaire, Bureau de poste          |
| Transports            | Arrêt, Station de métro ou de tram, Gare                    |

## Une ligne

- Le service le plus proche avec sa distance, et le nombre de ces services à moins de 1 km : « Boulangerie : la plus proche à 450 m, 3 à moins de 1 km ». Sans aucun à moins de 1 km, la ligne donne seulement le plus proche : « Bureau de poste : le plus proche à 1,8 km ». « Le plus proche » s'accorde au service.
- Une distance de moins de 1 km s'écrit en mètres, arrondie à la dizaine (« 450 m ») ; à partir de 1 km, en kilomètres avec une décimale (« 1,8 km »).
- Les distances sont à vol d'oiseau, du point de l'adresse au point du service.

## Éducation

- Les écoles, collèges et lycées sont nommés, avec leur secteur entre parenthèses : « public », « privé sous contrat » ou « privé hors contrat » (« Collège : Collège Jean Rostand (public), à 1,1 km »). Un établissement hors contrat compte comme les autres.
- Seuls les établissements ouverts comptent. Une école primaire compte à la fois comme école maternelle et comme école élémentaire. Les sections et les écoles post-bac seules ne comptent pas comme lycées.
- Une crèche est un établissement d'accueil du jeune enfant ou une micro-crèche.
- Sous l'éducation : « L'école la plus proche n'est pas forcément celle du secteur de l'adresse : la commune fixe la carte scolaire. »

## Santé, commerces et services

- Les autres services ne sont pas nommés : le nom d'un commerce ou d'un cabinet est souvent celui d'une personne.
- Un commerce alimentaire est une supérette, une épicerie, un supermarché ou un hypermarché. Un bureau de poste peut être un bureau, un relais ou une agence postale.

## Transports

- L'arrêt Tisséo le plus proche, avec sa distance et ses lignes : « Arrêt Aérostiers, à 210 m : bus 51, 72, 83, 84 ». Les lignes sont classées par mode (métro, tram, téléphérique, bus), puis par nom.
- Puis la station de métro ou de tram la plus proche, si ce n'est pas le même arrêt : « Station Balma-Gramont, à 1,4 km : métro A ».
- Puis la gare SNCF la plus proche : « Gare Montrabé, à 4,3 km ».

## Sources et messages

- Le bloc précise : « Distances à vol d'oiseau, le trajet réel est plus long. »
- Il indique ses sources : « Sources : Base permanente des équipements 2025 (Insee), Annuaire de l'éducation (ministère de l'Éducation nationale), réseau Tisséo (licence ODbL), données récupérées le <date> ».
- Les services sont cherchés jusqu'à 5 km, même hors de la commune de l'adresse. Un service introuvable à moins de 5 km s'annonce par sa propre formule : « Aucune crèche à moins de 5 km », « Aucun collège à moins de 5 km », « Aucun arrêt Tisséo à moins de 5 km »…
- Si les services ne répondent pas alors que le reste de la fiche répond, le bloc affiche « Les services proches de cette adresse sont indisponibles pour le moment. »

## Limites

- Pas de services sur la fiche quartier ni sur la carte.
- Pas de distance à pied, en voiture ou en transports, ni d'horaires ou de fréquences.
- Pas de carte scolaire ni d'indice de position sociale des écoles.
- Seul le réseau Tisséo est couvert : ni TER, ni cars régionaux, ni transport à la demande.
- Les autres équipements (sport, culture, spécialistes, services publics) ne sont pas repris.
