import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { FRAME_WIDTH } from '@/lib/cross-section';
import { ClosedHouse } from './closed-house';
import { CrossSectionScenery } from './cross-section-scenery';
import { OpenHouse } from './open-house';
import { Signpost } from './signpost';
import { StopSign } from './stop-sign';

const meta: Meta<typeof CrossSectionScenery> = {
  component: CrossSectionScenery,
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <figure>
      <CrossSectionScenery {...args} />
      <figcaption className="p-4">
        Le décor des dessins : le ciel, l’herbe et le sol.
      </figcaption>
    </figure>
  ),
};

export default meta;

type Story = StoryObj<typeof CrossSectionScenery>;

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

export const Wide: Story = {
  globals: WIDE,
  args: {
    width: FRAME_WIDTH.wide,
    height: 520,
    ground: 300,
    layers: 3,
    cracks: true,
  },
};

export const Phone: Story = {
  globals: PHONE,
  args: {
    width: FRAME_WIDTH.phone,
    height: 320,
    ground: 190,
    layers: 3,
    cracks: true,
  },
};

export const OneLayerWide: Story = {
  globals: WIDE,
  args: { width: FRAME_WIDTH.wide, height: 360, ground: 300, layers: 1 },
};

export const CompleteWide: Story = {
  globals: WIDE,
  args: {
    width: FRAME_WIDTH.wide,
    height: 520,
    ground: 340,
    layers: 2,
    cracks: true,
    children: (
      <>
        <Signpost x={150} y={348} outline="dashed" />
        <ClosedHouse x={-20} y={347} pale />
        <OpenHouse x={600} y={347} />
        <ClosedHouse x={1220} y={347} pale />
        <StopSign x={960} y={348} text="72" />
      </>
    ),
  },
};

export const CompletePhone: Story = {
  globals: PHONE,
  args: {
    width: FRAME_WIDTH.phone,
    height: 320,
    ground: 190,
    layers: 2,
    cracks: true,
    children: (
      <>
        <OpenHouse x={160} y={197} scale={0.55} />
        <StopSign x={345} y={198} text="72" scale={0.6} />
      </>
    ),
  },
};
