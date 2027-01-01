import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { FRAME_WIDTH } from '@/lib/cross-section';
import { CrossSectionScenery } from './cross-section-scenery';
import { EnergyHouse, EnergyBuilding } from './energy-drawings';
import { openBuildingShape } from './open-building';

const average = {
  walls: 'average',
  roof: 'average',
  floor: 'average',
} as const;
const unknown = { walls: null, roof: null, floor: null };
const building = {
  walls: 'insufficient',
  roof: 'veryGood',
  floor: 'veryGood',
} as const;
const diagnoses = [
  { cell: 7, letter: 'D' },
  { cell: 14, letter: 'F' },
  { cell: 22, letter: 'F' },
] as const;

function Scene({
  phone,
  example,
}: {
  phone: boolean;
  example: 'house' | 'unknown' | 'building' | 'large';
}) {
  const width = phone ? FRAME_WIDTH.phone : FRAME_WIDTH.wide;
  const scale = phone ? 0.68 : 1.12;
  const shape =
    example === 'large'
      ? { dwellings: 80, levels: 8 }
      : { dwellings: 30, levels: 5 };
  const house = example === 'house' || example === 'unknown';
  const sky = house ? 380 : openBuildingShape(shape).height + 70;
  const ground = Math.ceil(sky * scale);
  const position = { x: width / 2, y: ground + 7, scale };
  return (
    <figure>
      <CrossSectionScenery width={width} height={ground + 60} ground={ground}>
        {house ? (
          <EnergyHouse
            {...position}
            insulation={example === 'house' ? average : unknown}
            letter={example === 'house' ? 'D' : null}
          />
        ) : (
          <EnergyBuilding
            {...shape}
            {...position}
            diagnoses={
              example === 'large'
                ? [...diagnoses, { cell: 35, letter: null }]
                : diagnoses
            }
            insulation={building}
          />
        )}
      </CrossSectionScenery>
      <figcaption className="p-4">
        {house
          ? 'Isolation, aération et chauffage de la maison'
          : 'Isolation, aération et chauffage de l’immeuble'}
      </figcaption>
    </figure>
  );
}
const meta: Meta<typeof Scene> = {
  component: Scene,
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof Scene>;
function exampleStory(
  example: Parameters<typeof Scene>[0]['example'],
  phone: boolean,
): Story {
  return {
    args: { example, phone },
    globals: {
      viewport: { value: phone ? 'phone' : 'wide', isRotated: false },
    },
  };
}
export const MaisonD = exampleStory('house', false);
export const MaisonDTelephone = exampleStory('house', true);
export const MaisonSansNote = exampleStory('unknown', false);
export const MaisonSansNoteTelephone = exampleStory('unknown', true);
export const Immeuble30 = exampleStory('building', false);
export const Immeuble30Telephone = exampleStory('building', true);
export const Immeuble80 = exampleStory('large', false);
export const Immeuble80Telephone = exampleStory('large', true);
