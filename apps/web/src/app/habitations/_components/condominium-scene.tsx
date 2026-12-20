import type { DwellingCondominium } from '@house-atlas/shared';
import { ClosedBuilding } from '@/components/closed-building';
import { ClosedHouse } from '@/components/closed-house';
import { CrossSectionScenery } from '@/components/cross-section-scenery';
import {
  OpenBuilding,
  openBuildingPoints,
  openBuildingShape,
} from '@/components/open-building';
import { Signpost, signpostPoints } from '@/components/signpost';
import { BUILDING } from '@/lib/building-layout';
import { plural } from '@/lib/count-format';
import { FRAME_WIDTH } from '@/lib/cross-section';
import type { DrawingLegend } from '@/lib/drawing-legends';
import { managerTypeLabel, mandateLabel } from '../_lib/building-format';

export const REGISTRY_RULE =
  'Toute copropriété qui compte des logements doit être immatriculée au registre national des copropriétés.';
type Size = keyof typeof FRAME_WIDTH;

function registeredFrame(data: DwellingCondominium, size: Size) {
  const phone = size === 'phone';
  const width = FRAME_WIDTH[size];
  const ground = phone ? 200 : 370;
  const height = phone ? 320 : 550;
  const shape = {
    dwellings: data.dwellingLotCount ?? 0,
    parking: data.parkingLotCount || undefined,
  };
  const scale = Math.min(
    phone ? 0.65 : 0.93,
    (ground - 20) / (openBuildingShape(shape).height + BUILDING.roofHeight),
  );
  const placement = { x: width / 2, y: ground, scale };
  const points = openBuildingPoints(shape, placement, width);
  if (phone && points.lowerFacade.y - points.upperFacade.y < 32) {
    points.upperFacade.y = ground - 40;
    points.lowerFacade.y = ground - 8;
  }
  return {
    points,
    frame: {
      height,
      backdrop: (
        <CrossSectionScenery {...{ width, height, ground }}>
          <OpenBuilding {...shape} {...placement} />
        </CrossSectionScenery>
      ),
      art: null,
    },
  };
}

function emptyFrame(collective: boolean, size: Size) {
  const phone = size === 'phone';
  const width = FRAME_WIDTH[size];
  const ground = phone ? 180 : 310;
  const height = phone ? 260 : 380;
  const scale = phone ? 0.36 : 1;
  const x = phone ? 141 : 460;
  const sign = { x: phone ? 333 : 940, y: ground, scale: phone ? 0.59 : 1 };
  const home = { x, y: ground, scale };
  const distance = (collective ? 298 : 250) * scale;
  return {
    points: signpostPoints(sign, width),
    frame: {
      height,
      art: null,
      backdrop: (
        <CrossSectionScenery {...{ width, height, ground }} layers={1}>
          <ClosedHouse {...home} x={x - distance} pale />
          {collective ? (
            <ClosedBuilding {...home} />
          ) : (
            <ClosedHouse {...home} />
          )}
          <ClosedHouse {...home} x={x + distance} pale />
          <Signpost {...sign} outline="dashed" />
        </CrossSectionScenery>
      ),
    },
  };
}

function lots(count: number | null, description: string, empty: string) {
  if (count === null)
    return {
      value: 'Non renseigné',
      explanation: 'Le registre ne donne pas ce nombre.',
    };
  if (count === 0) return { value: 'Aucun', explanation: empty };
  return {
    value: plural(count, 'lot', 'lots'),
    explanation:
      count > 80 ? `${description} Le dessin en montre 80.` : description,
  };
}

function registeredItems(
  data: DwellingCondominium,
  wide: ReturnType<typeof registeredFrame>['points'],
  phone: ReturnType<typeof registeredFrame>['points'],
): DrawingLegend[] {
  return [
    {
      id: 'housing',
      name: 'Lots d’habitation',
      ...lots(
        data.dwellingLotCount,
        'Chaque case du dessin est un lot d’habitation de la copropriété, qui peut compter plusieurs bâtiments. Leur place est une illustration.',
        'Le registre ne compte aucun lot d’habitation.',
      ),
      place: { x: 0.32, y: 115, edge: 'right' },
      point: wide.cell,
      phonePoint: phone.cell,
    },
    {
      id: 'parking',
      name: 'Lots de stationnement',
      ...lots(
        data.parkingLotCount,
        'Les places de la copropriété, dessinées en sous-sol. Leur emplacement réel n’est pas connu.',
        'Le registre ne compte aucune place de stationnement.',
      ),
      place: { x: 0.32, y: 330, edge: 'right' },
      point: wide.basement,
      phonePoint: phone.basement,
    },
    {
      id: 'manager',
      name: 'Syndic',
      value: managerTypeLabel(data.managerType),
      explanation:
        'Le type de syndic seulement : son nom n’est jamais affiché.',
      place: { x: 0.68, y: 110, edge: 'left' },
      point: wide.upperFacade,
      phonePoint: phone.upperFacade,
    },
    {
      id: 'mandate',
      name: 'Mandat du syndic',
      value: mandateLabel(data.mandate),
      explanation:
        'L’état du mandat tel que la copropriété l’a déclaré au registre.',
      place: { x: 0.68, y: 260, edge: 'left' },
      point: wide.lowerFacade,
      phonePoint: phone.lowerFacade,
    },
  ];
}

export function condominiumScene(
  data: DwellingCondominium | null,
  collective: boolean,
) {
  if (data !== null) {
    const wide = registeredFrame(data, 'wide');
    const phone = registeredFrame(data, 'phone');
    return {
      drawing: { wide: wide.frame, phone: phone.frame },
      items: registeredItems(data, wide.points, phone.points),
    };
  }
  const wide = emptyFrame(collective, 'wide');
  const phone = emptyFrame(collective, 'phone');
  const items: DrawingLegend[] = [
    {
      id: 'registry',
      name: 'Copropriété',
      value: 'Aucune immatriculée ici',
      explanation: (
        <>
          <p>Aucune copropriété immatriculée n’est rattachée à ce bâtiment.</p>
          <p>{REGISTRY_RULE}</p>
        </>
      ),
      place: { x: 0.775, y: 115, edge: 'bottom' },
      point: wide.points.sign,
      phonePoint: phone.points.sign,
    },
  ];
  return { drawing: { wide: wide.frame, phone: phone.frame }, items };
}
