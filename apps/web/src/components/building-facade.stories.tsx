import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { ComponentProps } from 'react';
import { FRAME_WIDTH } from '@/lib/cross-section';
import { BuildingFacade } from './building-facade';
import { CrossSectionScenery } from './cross-section-scenery';

type Args = ComponentProps<typeof BuildingFacade>;
const meta: Meta<typeof BuildingFacade> = {
  component: BuildingFacade,
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <figure>
      <CrossSectionScenery
        width={args.scale === 1 ? FRAME_WIDTH.wide : FRAME_WIDTH.phone}
        height={args.y + 70}
        ground={args.y - 5}
      >
        <BuildingFacade {...args} />
      </CrossSectionScenery>
      <figcaption className="p-4">
        {args.kind === 'house' ? 'Maison' : 'Immeuble'} de face, coupe du mur et
        panneau des autorisations d’urbanisme.
      </figcaption>
    </figure>
  ),
};
export default meta;
type Example = Omit<Args, 'x' | 'y' | 'scale'>;
function story(
  example: Example,
  value: 'wide' | 'phone',
): StoryObj<typeof BuildingFacade> {
  const house = example.kind === 'house';
  const scale = value === 'wide' ? 1 : house ? 0.76 : 0.65;
  const y =
    Math.ceil(
      ((example.levelCount ?? 2) * (house ? 84 : 62) + (house ? 72 : 16)) *
        scale,
    ) + 40;
  return {
    globals: { viewport: { value, isRotated: false } },
    args: { ...example, scale, x: value === 'wide' ? 600 : 155, y },
  };
}
const blocks: Example = {
  kind: 'house',
  levelCount: 2,
  wallMaterials: ['agglomerate', 'concrete'],
  roofMaterials: ['tile'],
  constructionYear: 2000,
  groupBuildingCount: 3,
};
const wood: Example = {
  kind: 'house',
  levelCount: 1,
  wallMaterials: ['wood'],
  roofMaterials: ['slate'],
  constructionYear: null,
};
const stone: Example = {
  kind: 'house',
  levelCount: 3,
  wallMaterials: ['millstone'],
  roofMaterials: ['other'],
  constructionYear: 1910,
};
const brick: Example = {
  kind: 'building',
  levelCount: 5,
  wallMaterials: ['brick', 'concrete'],
  roofMaterials: [],
  constructionYear: 1962,
};
const concrete: Example = {
  kind: 'building',
  levelCount: 10,
  wallMaterials: ['concrete'],
  roofMaterials: ['tile'],
  constructionYear: 1987,
  groupBuildingCount: 2,
};
const unknown: Example = {
  kind: 'house',
  levelCount: null,
  wallMaterials: [],
  roofMaterials: [],
  constructionYear: null,
};
export const BlocksWide = story(blocks, 'wide');
export const BlocksPhone = story(blocks, 'phone');
export const WoodWide = story(wood, 'wide');
export const WoodPhone = story(wood, 'phone');
export const StoneWide = story(stone, 'wide');
export const StonePhone = story(stone, 'phone');
export const BrickWide = story(brick, 'wide');
export const BrickPhone = story(brick, 'phone');
export const ConcreteWide = story(concrete, 'wide');
export const ConcretePhone = story(concrete, 'phone');
export const UnknownWide = story(unknown, 'wide');
export const UnknownPhone = story(unknown, 'phone');
