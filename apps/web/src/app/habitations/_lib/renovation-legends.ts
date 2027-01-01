import type {
  BuildingHeatNetwork,
  BuildingHeritage,
  DwellingBuildingDetails,
  RenewablePotential,
} from '@house-atlas/shared';
import type { DrawingColumn } from '@/components/drawing-columns';
import { attachedBuildingsLabel } from './building-format';
import {
  ESTIMATE_NOTE,
  PRIORITY_NOTE,
  distanceValue,
} from './heat-network-format';
import {
  hasHeritageCards,
  heritageNotes,
  monumentDetail,
} from './heritage-format';
import { aquiferReasonKind, verdictLabel } from './renovation-format';
import type { AquiferReasonKind } from './renovation-format';

interface RenovationLegend {
  name: string;
  value: string;
  explanation: string;
}

type OutlineStyle = 'solid' | 'dashed';

export interface RenovationLegends {
  solarThermal: RenovationLegend;
  probeGeothermal: RenovationLegend;
  aquiferGeothermal: RenovationLegend;
  heatNetwork: RenovationLegend;
  heritage: RenovationLegend;
  pipe: OutlineStyle;
  panel: OutlineStyle;
}

type MinorGeothermal = RenewablePotential['probeGeothermal']['minorGeothermal'];

const NO_RENEWABLE = {
  value: 'Aucune indication',
  explanation:
    'Aucune indication sur les énergies renouvelables pour ce bâtiment.',
};

const REGIMES: Record<NonNullable<MinorGeothermal>, string> = {
  eligible: 'Il faut une déclaration simple.',
  expertOpinion: 'Il faut une déclaration, avec l’avis d’un expert agréé.',
  ineligible: 'Le projet sort du régime simplifié : il faut une autorisation.',
};

const AQUIFER_REASONS: Record<AquiferReasonKind, string> = {
  lowPotential: 'La nappe a un potentiel faible.',
  noWellSpace: 'Il n’y a pas la place pour deux puits sur la parcelle.',
};

const PRIORITY_SENTENCE =
  'Le bâtiment est dans la zone de développement prioritaire du réseau.';

const NO_PROTECTION =
  'Cette source n’identifie ni les sites patrimoniaux remarquables ni les sites classés ou inscrits : vérifiez en mairie avant des travaux extérieurs.';

function sentences(parts: (string | null)[]): string {
  return parts.filter((part) => part !== null).join(' ');
}

function regime(minorGeothermal: MinorGeothermal): string | null {
  return minorGeothermal === null ? null : REGIMES[minorGeothermal];
}

function renewableLegends(potential: RenewablePotential | null) {
  if (potential === null) {
    return {
      solarThermal: { name: 'Solaire thermique', ...NO_RENEWABLE },
      probeGeothermal: { name: 'Géothermie sur sondes', ...NO_RENEWABLE },
      aquiferGeothermal: { name: 'Géothermie sur nappe', ...NO_RENEWABLE },
    };
  }
  const { solarThermal, probeGeothermal, aquiferGeothermal } = potential;
  const reason = aquiferReasonKind(aquiferGeothermal);
  return {
    solarThermal: {
      name: 'Solaire thermique',
      value: verdictLabel(solarThermal.verdict),
      explanation: 'Des capteurs sur le toit peuvent chauffer l’eau.',
    },
    probeGeothermal: {
      name: 'Géothermie sur sondes',
      value: verdictLabel(probeGeothermal.verdict),
      explanation: sentences([
        'Un liquide descend dans le sol et en remonte la chaleur.',
        regime(probeGeothermal.minorGeothermal),
      ]),
    },
    aquiferGeothermal: {
      name: 'Géothermie sur nappe',
      value: verdictLabel(aquiferGeothermal.verdict),
      explanation: sentences([
        'Un puits prend l’eau de la nappe, un autre la rend.',
        reason === null ? null : AQUIFER_REASONS[reason],
        regime(aquiferGeothermal.minorGeothermal),
      ]),
    },
  };
}

function networkState({ planned }: BuildingHeatNetwork): string | null {
  if (planned === null) return null;
  return planned ? 'Réseau en construction ou en projet.' : 'Réseau existant.';
}

function heatNetworkLegend(
  heatNetwork: BuildingHeatNetwork | null,
): RenovationLegend {
  const name = 'Réseau de chaleur';
  if (heatNetwork === null) {
    return {
      name,
      value: 'Aucun repéré près d’ici',
      explanation: sentences([
        'Les maisons sont rarement étudiées.',
        ESTIMATE_NOTE,
      ]),
    };
  }
  const { distance, priorityArea } = heatNetwork;
  if (distance === 'connected') {
    return {
      name,
      value: distanceValue(heatNetwork),
      explanation: sentences([
        'Le bâtiment est raccordé à un réseau de chaleur.',
        priorityArea ? PRIORITY_SENTENCE : null,
      ]),
    };
  }
  return {
    name,
    value: distanceValue(heatNetwork),
    explanation: sentences([
      networkState(heatNetwork),
      priorityArea ? PRIORITY_SENTENCE : null,
      priorityArea ? PRIORITY_NOTE : null,
      ESTIMATE_NOTE,
    ]),
  };
}

function monumentSentence(heritage: BuildingHeritage): string | null {
  const detail = monumentDetail(heritage);
  return detail === null ? null : `${detail}.`;
}

function heritageValue({ monumentStatus }: BuildingHeritage): string {
  if (monumentStatus === 'monument') return 'Monument historique';
  if (monumentStatus === 'surroundings') return 'Aux abords d’un monument';
  return 'Repéré par le PLU';
}

function heritageLegend(heritage: BuildingHeritage | null): RenovationLegend {
  const name = 'Patrimoine';
  if (!hasHeritageCards(heritage)) {
    return {
      name,
      value: 'Aucune protection repérée',
      explanation: NO_PROTECTION,
    };
  }
  const monumentNote = heritageNotes({ ...heritage, planHeritage: false });
  const planNote = heritageNotes({
    ...heritage,
    monumentStatus: null,
    monument: null,
  });
  return {
    name,
    value: heritageValue(heritage),
    explanation: sentences([
      monumentSentence(heritage),
      ...monumentNote,
      heritage.planHeritage
        ? 'Le bâtiment est dans un périmètre patrimonial du PLU.'
        : null,
      ...planNote,
    ]),
  };
}

function pipeStyle(heatNetwork: BuildingHeatNetwork | null): OutlineStyle {
  if (heatNetwork === null) return 'dashed';
  return heatNetwork.distance === 'connected' || heatNetwork.planned === false
    ? 'solid'
    : 'dashed';
}

export function renovationLegends({
  renewablePotential,
  heatNetwork,
  heritage,
}: Pick<
  DwellingBuildingDetails,
  'renewablePotential' | 'heatNetwork' | 'heritage'
>): RenovationLegends {
  return {
    ...renewableLegends(renewablePotential),
    heatNetwork: heatNetworkLegend(heatNetwork),
    heritage: heritageLegend(heritage),
    pipe: pipeStyle(heatNetwork),
    panel: hasHeritageCards(heritage) ? 'solid' : 'dashed',
  };
}

const START_NOTE =
  'C’est une première indication, calculée pour chaque bâtiment à partir de données nationales. Elle ne remplace pas l’étude d’un professionnel.';

const DRAWING_NOTE =
  'C’est une illustration : il ne montre pas les équipements du bâtiment. Les profondeurs ne sont pas à l’échelle.';

export function renovationColumns({
  renewablePotential,
  groupBuildingCount,
}: Pick<
  DwellingBuildingDetails,
  'renewablePotential' | 'groupBuildingCount'
>): DrawingColumn[] {
  const columns: DrawingColumn[] = [];
  if (renewablePotential !== null) {
    columns.push({
      key: 'avant',
      title: 'Avant de vous lancer',
      body: { text: START_NOTE },
    });
  }
  columns.push({
    key: 'dessin',
    title: 'Le dessin',
    body: { text: DRAWING_NOTE },
  });
  if (groupBuildingCount > 1) {
    columns.push({
      key: 'batiment',
      title: 'Pour quel bâtiment ?',
      body: { text: attachedBuildingsLabel(groupBuildingCount) },
    });
  }
  return columns;
}
