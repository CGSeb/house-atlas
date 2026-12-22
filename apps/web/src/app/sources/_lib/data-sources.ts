export interface DataSource {
  name: string;
  producer: string;
  use: string;
  licence: string;
  url: string;
}

const OPEN_LICENCE = 'Licence Ouverte 2.0';

export const DATA_SOURCES: readonly DataSource[] = [
  {
    name: 'Plan IGN',
    producer: 'IGN',
    use: 'le fond de la carte et des petites cartes des pages',
    licence: OPEN_LICENCE,
    url: 'https://www.data.gouv.fr/datasets/plan-ign',
  },
  {
    name: 'Base Adresse Nationale',
    producer: 'IGN, DINUM',
    use: "la recherche d'adresse et la position de chaque adresse",
    licence: OPEN_LICENCE,
    url: 'https://adresse.data.gouv.fr',
  },
  {
    name: 'Référentiel national des bâtiments',
    producer: 'IGN, ADEME, CSTB',
    use: 'les bâtiments de la carte et le bâtiment de chaque adresse',
    licence: OPEN_LICENCE,
    url: 'https://rnb.beta.gouv.fr',
  },
  {
    name: 'Base de données nationale des bâtiments (BDNB)',
    producer: 'CSTB',
    use: "les caractéristiques des bâtiments, leur protection au titre du patrimoine, leurs logements sociaux, les réseaux de chaleur proches, les autorisations d'urbanisme des parcelles, la consommation d'électricité des immeubles et l'îlot de chaleur des quartiers",
    licence: OPEN_LICENCE,
    url: 'https://bdnb.io',
  },
  {
    name: 'Diagnostics de performance énergétique (DPE)',
    producer: 'ADEME',
    use: 'les étiquettes énergie et climat des logements',
    licence: OPEN_LICENCE,
    url: 'https://data.ademe.fr/datasets/dpe03existant',
  },
  {
    name: 'Demandes de valeurs foncières géolocalisées (DVF)',
    producer: 'DGFiP, Etalab',
    use: 'les prix médians de vente au m² des quartiers et des communes',
    licence: OPEN_LICENCE,
    url: 'https://www.data.gouv.fr/datasets/demandes-de-valeurs-foncieres-geolocalisees/',
  },
  {
    name: 'Carte des loyers',
    producer: 'Ministère de la Transition écologique, ANIL',
    use: "les loyers d'annonce estimés des communes",
    licence: OPEN_LICENCE,
    url: 'https://www.data.gouv.fr/datasets/carte-des-loyers-indicateurs-de-loyers-dannonce-par-commune-en-2025',
  },
  {
    name: "Registre national d'immatriculation des copropriétés",
    producer: 'Anah',
    use: 'la copropriété de chaque adresse',
    licence: OPEN_LICENCE,
    url: 'https://www.data.gouv.fr/datasets/registre-national-dimmatriculation-des-coproprietes',
  },
  {
    name: 'Géorisques',
    producer: 'Ministère de la Transition écologique, BRGM',
    use: 'les risques naturels et technologiques de chaque adresse',
    licence: OPEN_LICENCE,
    url: 'https://www.georisques.gouv.fr',
  },
  {
    name: 'Cartes de bruit stratégiques',
    producer: 'Cerema',
    use: "l'exposition au bruit de la route et du train de chaque adresse",
    licence: OPEN_LICENCE,
    url: 'https://www.data.gouv.fr/fr/datasets/cartes-de-bruit-strategiques-des-reseaux-routiers-et-ferroviaires-non-concedes-directive-europeenne-2002-49-ce/',
  },
  {
    name: 'Contours IRIS',
    producer: 'IGN, Insee',
    use: 'le contour des quartiers et des communes',
    licence: OPEN_LICENCE,
    url: 'https://www.data.gouv.fr/datasets/contours-iris-r-2',
  },
  {
    name: 'Recensement de la population',
    producer: 'Insee',
    use: "le type, l'occupation, la taille et l'âge des logements des quartiers et des communes",
    licence: OPEN_LICENCE,
    url: 'https://www.insee.fr/fr/statistiques/9061333',
  },
  {
    name: 'Revenus des ménages (Filosofi)',
    producer: 'Insee',
    use: 'le niveau de vie des quartiers et des communes',
    licence: OPEN_LICENCE,
    url: 'https://www.insee.fr/fr/metadonnees/source/serie/s1172',
  },
  {
    name: 'Base permanente des équipements',
    producer: 'Insee',
    use: 'les services de santé et les commerces à proximité',
    licence: OPEN_LICENCE,
    url: 'https://www.insee.fr/fr/metadonnees/source/serie/s1161',
  },
  {
    name: "Annuaire de l'éducation",
    producer: "Ministère de l'Éducation nationale",
    use: 'les écoles à proximité',
    licence: OPEN_LICENCE,
    url: 'https://data.education.gouv.fr/explore/dataset/fr-en-annuaire-education/',
  },
  {
    name: 'Ma connexion internet',
    producer: 'ARCEP',
    use: 'la fibre et les autres accès à internet de chaque adresse',
    licence: OPEN_LICENCE,
    url: 'https://www.data.gouv.fr/datasets/ma-connexion-internet/',
  },
  {
    name: 'Cadastre',
    producer: 'DGFiP, Etalab',
    use: 'la parcelle de chaque adresse',
    licence: OPEN_LICENCE,
    url: 'https://cadastre.data.gouv.fr/datasets/cadastre-etalab',
  },
  {
    name: 'Réseau Tisséo',
    producer: 'Tisséo',
    use: 'les arrêts et les lignes de transport à proximité',
    licence: 'ODbL',
    url: 'https://www.data.gouv.fr/datasets/tisseo-reseau-transport-urbain-toulousain',
  },
];
