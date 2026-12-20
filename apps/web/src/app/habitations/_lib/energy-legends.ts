import type {
  DiagnosisDetails,
  DIAGNOSIS_ENERGIES,
  HEATING_SYSTEMS,
  INSULATION_QUALITIES,
} from '@house-atlas/shared';
import { NOT_FILLED, ventilationLabel } from './diagnosis-details-format';

const missing = 'Ce diagnostic ne donne pas cette information.';
const illustration = 'Le dessin est une illustration.';
const qualities: Record<(typeof INSULATION_QUALITIES)[number], string> = {
  insufficient: 'Isolation insuffisante',
  average: 'Isolation moyenne',
  good: 'Bonne isolation',
  veryGood: 'Très bonne isolation',
};
const energies: Record<(typeof DIAGNOSIS_ENERGIES)[number], string> = {
  electricity: 'à l’électricité',
  gas: 'au gaz',
  heatNetwork: 'par un réseau de chaleur',
  wood: 'au bois',
  fuelOil: 'au fioul',
  lpg: 'au gaz en citerne ou en bouteille',
  other: 'avec une autre énergie',
};
const systems: Record<(typeof HEATING_SYSTEMS)[number], string> = {
  individual: 'individuel',
  collective: 'collectif',
  mixed: 'individuel et collectif',
};

function heatingExplanation({
  heating: { energy },
  hotWaterEnergy: water,
}: DiagnosisDetails) {
  if (energy === null)
    return water === null
      ? 'L’énergie du chauffage et celle de l’eau chaude ne sont pas renseignées.'
      : `Eau chaude ${energies[water]}. L’énergie du chauffage n’est pas renseignée.`;
  if (water === null) return 'L’énergie de l’eau chaude n’est pas renseignée.';
  if (energy !== water)
    return `Chauffage ${energies[energy]}, eau chaude ${energies[water]}.`;
  return energy === 'other'
    ? 'Deux énergies que le diagnostic ne précise pas.'
    : 'Le chauffage et l’eau chaude ont la même énergie.';
}

function heatingLegend(details: DiagnosisDetails) {
  const { energy, system } = details.heating;
  const unknown = energy === null && system === null;
  const text = energy === null ? 'énergie non renseignée' : energies[energy];
  const mode = system === null ? '' : `, ${systems[system]}`;
  return {
    id: 'heating',
    name: 'Chauffage et eau chaude',
    value: unknown
      ? NOT_FILLED.masculine
      : text.charAt(0).toUpperCase() + text.slice(1) + mode,
    explanation:
      unknown && details.hotWaterEnergy === null
        ? missing
        : `${heatingExplanation(details)} ${illustration}`,
  } as const;
}

export function energyLegends(details: DiagnosisDetails) {
  const { insulation, ventilation } = details;
  function layer(
    id: 'roof' | 'wall' | 'window' | 'floor',
    name: string,
    quality: typeof insulation.roof,
    description: string,
  ) {
    return {
      id,
      name,
      value: quality === null ? 'Isolation non renseignée' : qualities[quality],
      explanation:
        quality === null
          ? missing
          : `${description} Le diagnostic note chaque paroi sur quatre niveaux : insuffisante, moyenne, bonne, très bonne.`,
    };
  }
  return [
    layer('roof', 'Toit', insulation.roof, 'La couche jaune sous le toit.'),
    layer(
      'wall',
      'Murs',
      insulation.walls,
      'La couche jaune le long des murs.',
    ),
    layer(
      'window',
      'Fenêtres',
      insulation.windows,
      'Les fenêtres, vues dans l’épaisseur du mur.',
    ),
    layer(
      'floor',
      'Plancher bas',
      insulation.floor,
      'La couche jaune sous le rez-de-chaussée.',
    ),
    {
      id: 'ventilation',
      name: 'Ventilation',
      value: ventilationLabel(ventilation) ?? NOT_FILLED.feminine,
      explanation:
        ventilation === null
          ? missing
          : `La façon dont l’air du logement est renouvelé. ${illustration}`,
    } as const,
    heatingLegend(details),
  ];
}
