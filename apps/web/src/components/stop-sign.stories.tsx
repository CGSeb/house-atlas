import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { FRAME_WIDTH } from '@/lib/cross-section';
import { CrossSectionScenery } from './cross-section-scenery';
import { StopSign } from './stop-sign';

const meta: Meta<typeof StopSign> = {
  component: StopSign,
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
          <StopSign {...args} />
        </CrossSectionScenery>
        <figcaption className="p-4">
          Un panneau d’arrêt planté dans l’herbe.
        </figcaption>
      </figure>
    );
  },
};

export default meta;

type Story = StoryObj<typeof StopSign>;

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

export const Wide: Story = {
  globals: WIDE,
  args: { x: 600, y: 168, text: '72' },
};

export const Phone: Story = {
  globals: PHONE,
  args: { x: 195, y: 128, scale: 0.6, text: '72' },
};

export const FiveCharactersWide: Story = {
  globals: WIDE,
  args: { x: 600, y: 168, text: 'CIMTR' },
};

export const FiveCharactersPhone: Story = {
  globals: PHONE,
  args: { x: 195, y: 128, scale: 0.6, text: 'CIMTR' },
};

export const EmptyWide: Story = {
  globals: WIDE,
  args: { x: 600, y: 168, text: '' },
};
