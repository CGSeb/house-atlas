import type { ComponentProps } from 'react';
import { ClosedHouse } from './closed-house';
import { CrossSectionScenery } from './cross-section-scenery';
import { OpenHouse } from './open-house';

type StreetHouse = Omit<ComponentProps<typeof ClosedHouse>, 'y' | 'scale'>;

export const HOME_STREET = {
  width: 1280,
  height: 330,
  ground: 270,
  houseScale: 0.8,
  openHouse: { x: 680, scale: 0.42 },
} as const;

const BASE = HOME_STREET.ground + 7;

const SLATE_TOWER = { roof: 'var(--roof-slate)', roofPitch: 'low' } as const;

export const STREET_HOUSES: readonly StreetHouse[] = [
  {
    x: -255,
    width: 230,
    storeys: 2,
    facade: 'var(--surface-raised)',
    ...SLATE_TOWER,
  },
  { x: -70, width: 190, facade: 'var(--facade-pink)' },
  { x: 115, width: 188, facade: 'var(--facade-sand)' },
  {
    x: 280,
    width: 163,
    storeys: 2,
    facade: 'var(--surface-raised)',
    ...SLATE_TOWER,
  },
  { x: 465, width: 238, facade: 'var(--facade-pink)' },
  {
    x: 895,
    width: 263,
    storeys: 3,
    facade: 'var(--facade-sand)',
    ...SLATE_TOWER,
  },
  { x: 1130, width: 250, facade: 'var(--facade-sage)' },
  { x: 1345, width: 190, storeys: 2, facade: 'var(--facade-sand)' },
  { x: 1540, width: 220, facade: 'var(--surface-raised)' },
];

export function HomeStreet() {
  return (
    <CrossSectionScenery
      width={HOME_STREET.width}
      height={HOME_STREET.height}
      ground={HOME_STREET.ground}
      layers={1}
    >
      {STREET_HOUSES.map((house) => (
        <ClosedHouse
          key={house.x}
          {...house}
          y={BASE}
          scale={HOME_STREET.houseScale}
        />
      ))}
      <OpenHouse
        x={HOME_STREET.openHouse.x}
        y={BASE}
        scale={HOME_STREET.openHouse.scale}
      />
    </CrossSectionScenery>
  );
}
