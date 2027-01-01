import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { ComponentProps } from 'react';
import {
  BASEMENT,
  BUILDING,
  bodyHeight,
  buildingLevels,
  closedFacadeLevels,
} from '@/lib/building-layout';
import { FRAME_WIDTH } from '@/lib/cross-section';
import { CrossSectionScenery } from './cross-section-scenery';
import { OpenBuilding } from './open-building';

type Args = ComponentProps<typeof OpenBuilding>;

const PHONE_SCALE = 0.72;
const SKY_MARGIN = 40;
const GRASS_MIDDLE = 7;

function frameOf(args: Args) {
  const scale = args.scale ?? 1;
  const shared = buildingLevels(args.dwellings, args.levels);
  const levels =
    shared.length === 0 ? closedFacadeLevels(args.levels) : shared.length;
  const sky = Math.round(
    (bodyHeight(levels) + BUILDING.roofHeight + SKY_MARGIN) * scale,
  );
  const below =
    args.parking === undefined ? 90 : BASEMENT.top + BASEMENT.height + 50;
  return { ground: sky, height: sky + Math.round(below * scale) };
}

const meta: Meta<typeof OpenBuilding> = {
  component: OpenBuilding,
  parameters: { layout: 'fullscreen' },
  render: (args) => {
    const wide = args.scale === undefined;
    const { ground, height } = frameOf(args);
    return (
      <figure>
        <CrossSectionScenery
          width={wide ? FRAME_WIDTH.wide : FRAME_WIDTH.phone}
          height={height}
          ground={ground}
        >
          <OpenBuilding {...args} y={ground + GRASS_MIDDLE} />
        </CrossSectionScenery>
        <figcaption className="p-4">
          L’immeuble ouvert : une case par logement, rangées par niveau.
        </figcaption>
      </figure>
    );
  },
};

export default meta;

type Story = StoryObj<typeof OpenBuilding>;

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };
const AT_WIDE = { x: 600, y: 0 };
const AT_PHONE = { x: 195, y: 0, scale: PHONE_SCALE };

const LABELS = [
  { cell: 7, letter: 'D' },
  { cell: 14, letter: 'F' },
  { cell: 22, letter: 'F' },
] as const;

const ALL_LETTERS = (
  ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'] as const
).map((letter, cell) => ({ cell, letter }));

export const FourWide: Story = {
  globals: WIDE,
  args: { ...AT_WIDE, dwellings: 4 },
};

export const FourPhone: Story = {
  globals: PHONE,
  args: { ...AT_PHONE, dwellings: 4 },
};

export const ThirtyWide: Story = {
  globals: WIDE,
  args: { ...AT_WIDE, dwellings: 30, levels: 5 },
};

export const ThirtyPhone: Story = {
  globals: PHONE,
  args: { ...AT_PHONE, dwellings: 30, levels: 5 },
};

export const EightyWide: Story = {
  globals: WIDE,
  args: { ...AT_WIDE, dwellings: 80 },
};

export const EightyPhone: Story = {
  globals: PHONE,
  args: { ...AT_PHONE, dwellings: 80 },
};

export const WithBasementWide: Story = {
  globals: WIDE,
  args: { ...AT_WIDE, dwellings: 22, levels: 5, parking: 22 },
};

export const WithBasementPhone: Story = {
  globals: PHONE,
  args: { ...AT_PHONE, dwellings: 22, levels: 5, parking: 22 },
};

export const EightyWithBasementWide: Story = {
  globals: WIDE,
  args: { ...AT_WIDE, dwellings: 80, parking: 80 },
};

export const EightyWithBasementPhone: Story = {
  globals: PHONE,
  args: { ...AT_PHONE, dwellings: 80, parking: 80 },
};

export const LabelledWide: Story = {
  globals: WIDE,
  args: {
    ...AT_WIDE,
    dwellings: 30,
    levels: 5,
    furnished: false,
    labels: LABELS,
  },
};

export const LabelledPhone: Story = {
  globals: PHONE,
  args: {
    ...AT_PHONE,
    dwellings: 30,
    levels: 5,
    furnished: false,
    labels: LABELS,
  },
};

export const TenPerLevelLabelledPhone: Story = {
  globals: PHONE,
  args: {
    ...AT_PHONE,
    dwellings: 80,
    levels: 8,
    furnished: false,
    labels: ALL_LETTERS,
  },
};

export const ClosedFacadeWide: Story = {
  globals: WIDE,
  args: { ...AT_WIDE, dwellings: 0 },
};

export const ClosedFacadePhone: Story = {
  globals: PHONE,
  args: { ...AT_PHONE, dwellings: 0 },
};

export const FourWithBasementWide: Story = {
  globals: WIDE,
  args: { ...AT_WIDE, dwellings: 4, parking: 4 },
};

export const FourWithBasementPhone: Story = {
  globals: PHONE,
  args: { ...AT_PHONE, dwellings: 4, parking: 4 },
};

export const ThirtyWithBasementWide: Story = {
  globals: WIDE,
  args: { ...AT_WIDE, dwellings: 30, levels: 5, parking: 30 },
};

export const ThirtyWithBasementPhone: Story = {
  globals: PHONE,
  args: { ...AT_PHONE, dwellings: 30, levels: 5, parking: 30 },
};
