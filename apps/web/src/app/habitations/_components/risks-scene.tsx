import type { AddressRisks, ListedRisk } from '@house-atlas/shared';
import { RisksDrawing, risksDrawingPoints } from '@/components/risks-drawing';
import type { Drawing } from '@/components/drawing-legends';
import type {
  DrawingLegend,
  LegendGroup,
  LegendItem,
  LegendPlace,
} from '@/lib/drawing-legends';
import { legendSize } from '@/lib/drawing-legends';
import { MAX_RISKS, NOISE_PASTILLE_X, RISKS_FRAMES } from '@/lib/risks-layout';
import type { RiskShape } from '@/lib/risks-layout';
import {
  clayExplanation,
  clayValue,
  listedRisks,
  listedRiskExplanation,
  listedRiskName,
  nothingListedExplanation,
  radonExplanation,
  radonValue,
  riskShapeOf,
  seismicValue,
  SEISMIC_EXPLANATION,
} from '../_lib/risk-labels';
import { noiseExplanation, noiseValue } from '../_lib/noise-labels';

type RisksHome = 'house' | 'building';

interface Scene {
  risks: AddressRisks;
  home: RisksHome;
}

type UnplacedLegend = Omit<DrawingLegend, 'place'>;

const GROUP_ADDRESS: LegendGroup = {
  title: 'Ce qu’on sait à l’adresse',
  shortTitle: 'À l’adresse',
  place: { x: 0.11, y: 16 },
  phonePlace: { x: 0.05, y: 16 },
};

const GROUP_COMMUNE: LegendGroup = {
  title: 'Ce qu’on sait pour la commune',
  shortTitle: 'Dans la commune',
  place: { x: 0.52, y: 16 },
  phonePlace: { x: 0.58, y: 16 },
};

const STACK_TOP = 56;
const STACK_GAP = 12;
const RIGHT_EDGE = 0.885;
const CLAY_EDGE = 0.27;

const NOISE_SIDES = ['road', 'rail'] as const;

function stack(legends: readonly UnplacedLegend[]): DrawingLegend[] {
  let top = STACK_TOP;
  return legends.map((legend) => {
    const { height } = legendSize({
      ...legend,
      place: { x: 0, y: 0, edge: 'left' },
    });
    const place: LegendPlace = {
      x: RIGHT_EDGE,
      y: top + height / 2,
      edge: 'right',
    };
    top += height + STACK_GAP;
    return { ...legend, place };
  });
}

type RisksPoints = ReturnType<typeof risksDrawingPoints>;

interface Placed {
  wide: RisksPoints;
  phone: RisksPoints;
}

function listedLegend(
  risk: ListedRisk,
  index: number,
  points: Placed,
): UnplacedLegend {
  return {
    id: `risque-${index}`,
    name: listedRiskName(risk),
    value: 'Risque recensé',
    explanation: listedRiskExplanation(risk),
    point: points.wide.risks[index] ?? points.wide.clay,
    phonePoint: points.phone.risks[index] ?? points.phone.clay,
  };
}

function communeLegend(risks: AddressRisks, points: Placed): UnplacedLegend[] {
  const legends: UnplacedLegend[] = [];
  if (risks.naturalRisks.length === 0 && risks.technologicalRisks.length === 0)
    legends.push({
      id: 'risques-recenses',
      name: 'Risques recensés',
      value: 'Aucun',
      explanation: nothingListedExplanation(),
      point: points.wide.grass ?? points.wide.radon,
      phonePoint: points.phone.grass ?? points.phone.radon,
    });
  legends.push(
    {
      id: 'radon',
      name: 'Radon',
      value: radonValue(risks.radonClass),
      explanation: radonExplanation(risks.radonClass),
      point: points.wide.radon,
      phonePoint: points.phone.radon,
    },
    {
      id: 'seismic',
      name: 'Sismicité',
      value: seismicValue(risks.seismicZone),
      explanation: SEISMIC_EXPLANATION,
      point: points.wide.seismic,
      phonePoint: points.phone.seismic,
    },
  );
  return legends;
}

function noiseLegends(risks: AddressRisks): DrawingLegend[] {
  return NOISE_SIDES.map((side) => ({
    id: `noise-${side}`,
    name: side === 'road' ? 'Bruit routier' : 'Bruit ferroviaire',
    value: noiseValue(risks.noiseExposure[side]),
    explanation: noiseExplanation(),
    point: { x: NOISE_PASTILLE_X[side], y: RISKS_FRAMES.wide.ground },
    phonePoint: { x: NOISE_PASTILLE_X[side], y: RISKS_FRAMES.phone.ground },
    place: {
      x: NOISE_PASTILLE_X[side],
      y: RISKS_FRAMES.wide.ground,
      edge: 'left',
    },
  }));
}

export function risksScene({ risks, home }: Scene): {
  drawing: Drawing;
  items: LegendItem[];
} {
  const shapes = listedRisks(risks)
    .slice(0, MAX_RISKS)
    .map((risk) => riskShapeOf(risk.code));
  const points: Placed = {
    wide: risksDrawingPoints({ frame: 'wide', risks: shapes }),
    phone: risksDrawingPoints({ frame: 'phone', risks: shapes }),
  };
  const clay: DrawingLegend = {
    id: 'clay',
    name: 'Argiles',
    value: clayValue(risks.clayExposure),
    explanation: clayExplanation(risks.clayExposure),
    point: points.wide.clay,
    phonePoint: points.phone.clay,
    place: { x: CLAY_EDGE, y: points.wide.clay.y, edge: 'left' },
  };
  const right = stack([
    ...listedRisks(risks)
      .slice(0, MAX_RISKS)
      .map((risk, index) => listedLegend(risk, index, points)),
    ...communeLegend(risks, points),
  ]);
  return {
    drawing: sceneDrawing(shapes, home, risks.clayExposure),
    items: [
      GROUP_ADDRESS,
      clay,
      ...noiseLegends(risks),
      GROUP_COMMUNE,
      ...right,
    ],
  };
}

function sceneDrawing(
  shapes: RiskShape[],
  home: RisksHome,
  clayExposure: AddressRisks['clayExposure'],
): Drawing {
  const cracks = clayExposure === 'medium' || clayExposure === 'high';
  return {
    wide: {
      height: RISKS_FRAMES.wide.height,
      art: (
        <RisksDrawing frame="wide" home={home} cracks={cracks} risks={shapes} />
      ),
    },
    phone: {
      height: RISKS_FRAMES.phone.height,
      art: (
        <RisksDrawing
          frame="phone"
          home={home}
          cracks={cracks}
          risks={shapes}
        />
      ),
    },
  };
}
