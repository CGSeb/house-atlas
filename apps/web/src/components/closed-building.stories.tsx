import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { FRAME_WIDTH } from '@/lib/cross-section';
import { ClosedBuilding } from './closed-building';
import { CrossSectionScenery } from './cross-section-scenery';

const meta: Meta<typeof ClosedBuilding> = {
  component: ClosedBuilding,
  parameters: { layout: 'fullscreen' },
  render: (args) => {
    const wide = args.scale === undefined;
    return (
      <figure>
        <CrossSectionScenery
          width={wide ? FRAME_WIDTH.wide : FRAME_WIDTH.phone}
          height={wide ? 340 : 260}
          ground={args.y - 7}
        >
          <ClosedBuilding {...args} />
        </CrossSectionScenery>
        <figcaption className="p-4">
          L’immeuble fermé : trois niveaux de façade sous un toit plat.
        </figcaption>
      </figure>
    );
  },
};

export default meta;

type Story = StoryObj<typeof ClosedBuilding>;

export const Wide: Story = {
  globals: { viewport: { value: 'wide', isRotated: false } },
  args: { x: 600, y: 267 },
};

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  args: { x: 195, y: 187, scale: 0.72 },
};
