import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { BUILDING } from '@/lib/building-layout';
import { BuildingCell } from './building-cell';

const meta: Meta<typeof BuildingCell> = {
  component: BuildingCell,
  render: (args) => (
    <figure>
      <svg
        aria-hidden="true"
        focusable="false"
        width={args.box.width + 20}
        height={BUILDING.cellHeight + 20}
        viewBox={`${args.box.x - 10} ${args.box.y - 10} ${args.box.width + 20} ${BUILDING.cellHeight + 20}`}
        className="bg-wall-section"
      >
        <BuildingCell {...args} />
      </svg>
      <figcaption className="p-4">
        Une case de l’immeuble : un logement.
      </figcaption>
    </figure>
  ),
};

export default meta;

type Story = StoryObj<typeof BuildingCell>;

const WIDE_CELL = { index: 0, x: 0, y: 0, width: 80 };
const NARROW_CELL = { index: 2, x: 0, y: 0, width: 36.6 };

export const Empty: Story = { args: { box: WIDE_CELL, furnished: false } };

export const Furnished: Story = { args: { box: WIDE_CELL, furnished: true } };

export const FurnishedNarrow: Story = {
  args: { box: NARROW_CELL, furnished: true },
};

export const Labelled: Story = {
  args: {
    box: WIDE_CELL,
    furnished: true,
    label: { cell: 0, letter: 'F' },
  },
};

export const LabelledNarrowClimate: Story = {
  args: {
    box: NARROW_CELL,
    furnished: false,
    label: { cell: 2, letter: 'G', scale: 'climate' },
  },
};
