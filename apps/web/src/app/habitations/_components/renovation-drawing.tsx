import type { DwellingBuildingDetails } from '@house-atlas/shared';
import type { Drawing } from '@/components/drawing-legends';
import {
  RenovationSubsoil,
  renovationPoints,
} from '@/components/renovation-subsoil';
import type { DrawingPoint } from '@/lib/cross-section';
import type { DrawingLegend, LegendPlace } from '@/lib/drawing-legends';
import { renovationLegends } from '../_lib/renovation-legends';

const HEIGHTS = { wide: 620, phone: 400 } as const;

const places = {
  solarThermal: { x: 0.62, y: 120, edge: 'left' },
  heritage: { x: 0.115, y: 150, edge: 'left' },
  probeGeothermal: { x: 0.13, y: 420, edge: 'left' },
  heatNetwork: { x: 0.885, y: 430, edge: 'right' },
  aquiferGeothermal: { x: 0.885, y: 560, edge: 'right' },
} satisfies Record<string, LegendPlace>;

const ORDER = [
  'solarThermal',
  'probeGeothermal',
  'aquiferGeothermal',
  'heatNetwork',
  'heritage',
] as const;

type LegendId = (typeof ORDER)[number];

interface Scene {
  details: DwellingBuildingDetails;
  building: 'house' | 'building';
}

function pointsOf(
  phone: boolean,
  building: 'house' | 'building',
): Record<LegendId, DrawingPoint> {
  const points = renovationPoints({ phone, building });
  return {
    solarThermal: points.roof,
    probeGeothermal: points.probe,
    aquiferGeothermal: points.wells,
    heatNetwork: points.pipe,
    heritage: points.sign,
  };
}

function backdrop(
  phone: boolean,
  building: 'house' | 'building',
  pipeDashed: boolean,
  signDashed: boolean,
) {
  return (
    <RenovationSubsoil
      phone={phone}
      building={building}
      pipeDashed={pipeDashed}
      signDashed={signDashed}
    />
  );
}

export function renovationScene({ details, building }: Scene): {
  drawing: Drawing;
  items: DrawingLegend[];
} {
  const legends = renovationLegends(details);
  const widePoints = pointsOf(false, building);
  const phonePoints = pointsOf(true, building);
  const items = ORDER.map((id) => ({
    id,
    ...legends[id],
    place: places[id],
    point: widePoints[id],
    phonePoint: phonePoints[id],
  }));
  return {
    drawing: {
      wide: {
        height: HEIGHTS.wide,
        art: null,
        backdrop: backdrop(
          false,
          building,
          legends.pipe === 'dashed',
          legends.panel === 'dashed',
        ),
      },
      phone: {
        height: HEIGHTS.phone,
        art: null,
        backdrop: backdrop(
          true,
          building,
          legends.pipe === 'dashed',
          legends.panel === 'dashed',
        ),
      },
    },
    items,
  };
}
