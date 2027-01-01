import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { FRAME_WIDTH } from '@/lib/cross-section';
import { ClosedHouse } from './closed-house';
import { CrossSectionScenery } from './cross-section-scenery';

const meta: Meta<typeof ClosedHouse> = {
  component: ClosedHouse,
  parameters: { layout: 'fullscreen' },
  render: (args) => {
    const wide = args.scale === undefined;
    return (
      <figure>
        <CrossSectionScenery
          width={wide ? FRAME_WIDTH.wide : FRAME_WIDTH.phone}
          height={wide ? 360 : 260}
          ground={args.y - 7}
        >
          <ClosedHouse {...args} />
        </CrossSectionScenery>
        <figcaption className="p-4">
          La maison fermée : sa façade, son toit, sa porte et ses fenêtres.
        </figcaption>
      </figure>
    );
  },
};

export default meta;

type Story = StoryObj<typeof ClosedHouse>;

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

export const Wide: Story = { globals: WIDE, args: { x: 600, y: 247 } };

export const Phone: Story = {
  globals: PHONE,
  args: { x: 195, y: 187, scale: 0.7 },
};

export const PaleNeighbourWide: Story = {
  globals: WIDE,
  args: { x: 600, y: 247, pale: true },
};

export const PaleNeighbourPhone: Story = {
  globals: PHONE,
  args: { x: 195, y: 187, scale: 0.7, pale: true },
};

export const OtherColorsWide: Story = {
  globals: WIDE,
  args: {
    x: 600,
    y: 247,
    facade: 'var(--surface-raised)',
    roof: 'var(--tone-education)',
  },
};

export const BuildingWide: Story = {
  globals: WIDE,
  args: {
    x: 600,
    y: 347,
    width: 263,
    storeys: 3,
    roofPitch: 'low',
    facade: 'var(--facade-sand)',
    roof: 'var(--roof-slate)',
  },
};

export const NarrowUpperStoreyPhone: Story = {
  globals: PHONE,
  args: {
    x: 195,
    y: 237,
    scale: 0.7,
    width: 150,
    storeys: 2,
    facade: 'var(--facade-sage)',
  },
};
