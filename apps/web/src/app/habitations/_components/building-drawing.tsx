import {
  BuildingFacade,
  buildingFacadePoints,
} from '@/components/building-facade';
import { CrossSectionScenery } from '@/components/cross-section-scenery';
import { DrawingLegends } from '@/components/drawing-legends';
import { FRAME_WIDTH } from '@/lib/cross-section';
import type { DrawingLegend, LegendPlace } from '@/lib/drawing-legends';
import { buildingLegends, type FacadeData } from '../_lib/building-legends';

const places = {
  roof: { x: 0.675, y: 80, edge: 'left' },
  wall: { x: 0.325, y: 105, edge: 'right' },
  level: { x: 0.325, y: 258, edge: 'right' },
  ruler: { x: 0.29, y: 350, edge: 'right' },
  dwelling: { x: 0.675, y: 382, edge: 'left' },
  sign: { x: 0.675, y: 218, edge: 'left' },
} satisfies Record<string, LegendPlace>;

function frame({ details, kind }: FacadeData, size: keyof typeof FRAME_WIDTH) {
  const width = FRAME_WIDTH[size];
  const wide = size === 'wide';
  const height = wide ? 440 : 340;
  const ground = wide ? 402 : 300;
  const house = kind === 'house';
  const levels = details.levelCount ?? (house ? 2 : 4);
  const drawnHeight = house
    ? Math.min(levels, 3) * 84 + 72
    : Math.min(levels, 10) * 62 + 16;
  const scale = Math.min(
    wide ? 1 : house ? 0.76 : 0.6,
    (ground - 30) / drawnHeight,
  );
  const shape = {
    kind,
    x: width / 2 - (wide ? 0 : 20),
    y: ground,
    scale,
    levelCount: details.levelCount,
  };
  return {
    points: buildingFacadePoints(shape, width),
    height,
    backdrop: (
      <CrossSectionScenery
        width={width}
        height={height}
        ground={ground}
        layers={1}
      >
        <BuildingFacade
          {...shape}
          constructionYear={details.constructionYear}
          groupBuildingCount={details.groupBuildingCount}
          wallMaterials={details.wallMaterials}
          roofMaterials={details.roofMaterials}
        />
      </CrossSectionScenery>
    ),
    art: null,
  };
}

export function buildingDrawing(data: FacadeData) {
  const wide = frame(data, 'wide');
  const phone = frame(data, 'phone');
  if (data.kind === 'building') {
    phone.points.roof.x += 14 / FRAME_WIDTH.phone;
    phone.points.roof.y -= 6;
  }
  const items: DrawingLegend[] = buildingLegends(data).map((legend) => ({
    ...legend,
    place: places[legend.id],
    point: wide.points[legend.id],
    phonePoint: phone.points[legend.id],
  }));
  return { drawing: { wide, phone }, items };
}

export function BuildingDrawing(data: FacadeData) {
  return <DrawingLegends {...buildingDrawing(data)} numbered />;
}
