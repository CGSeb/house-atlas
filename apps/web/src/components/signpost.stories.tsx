import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { FRAME_WIDTH } from '@/lib/cross-section';
import { CrossSectionScenery } from './cross-section-scenery';
import { Signpost } from './signpost';

const meta: Meta<typeof Signpost> = {
  component: Signpost,
  parameters: { layout: 'fullscreen' },
  render: (args) => {
    const wide = args.scale === undefined;
    return (
      <figure>
        <CrossSectionScenery
          width={wide ? FRAME_WIDTH.wide : FRAME_WIDTH.phone}
          height={wide ? 260 : 200}
          ground={args.y - 8}
        >
          <Signpost {...args} />
        </CrossSectionScenery>
        <figcaption className="p-4">Un panneau planté dans l’herbe.</figcaption>
      </figure>
    );
  },
};

export default meta;

type Story = StoryObj<typeof Signpost>;

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

export const SolidWide: Story = {
  globals: WIDE,
  args: { x: 600, y: 168, outline: 'solid' },
};

export const SolidPhone: Story = {
  globals: PHONE,
  args: { x: 195, y: 128, scale: 0.6, outline: 'solid' },
};

export const DashedWide: Story = {
  globals: WIDE,
  args: { x: 600, y: 168, outline: 'dashed' },
};

export const DashedPhone: Story = {
  globals: PHONE,
  args: { x: 195, y: 128, scale: 0.6, outline: 'dashed' },
};
