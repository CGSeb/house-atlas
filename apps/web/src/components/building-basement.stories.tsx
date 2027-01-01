import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { ComponentProps } from 'react';
import { FRAME_WIDTH } from '@/lib/cross-section';
import { BuildingBasement } from './building-basement';
import { CrossSectionScenery } from './cross-section-scenery';

type Story = StoryObj<typeof BuildingBasement>;

function renderAt(phone: boolean) {
  return (args: ComponentProps<typeof BuildingBasement>) => (
    <figure>
      <CrossSectionScenery
        width={phone ? FRAME_WIDTH.phone : FRAME_WIDTH.wide}
        height={phone ? 180 : 240}
        ground={40}
      >
        <g
          transform={
            phone ? 'translate(195 47) scale(0.72)' : 'translate(600 47)'
          }
        >
          <BuildingBasement {...args} />
        </g>
      </CrossSectionScenery>
      <figcaption className="p-4">
        Le sous-sol : une place par lot de stationnement, sous l’herbe.
      </figcaption>
    </figure>
  );
}

const meta: Meta<typeof BuildingBasement> = {
  component: BuildingBasement,
  parameters: { layout: 'fullscreen' },
};

export default meta;

const WIDE = {
  globals: { viewport: { value: 'wide', isRotated: false } },
  render: renderAt(false),
};
const PHONE = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: renderAt(true),
};

export const OnePlaceWide: Story = { ...WIDE, args: { parking: 1 } };

export const TwentyTwoPlacesWide: Story = { ...WIDE, args: { parking: 22 } };

export const TwentyTwoPlacesPhone: Story = { ...PHONE, args: { parking: 22 } };

export const EightyPlacesWide: Story = { ...WIDE, args: { parking: 80 } };

export const EightyPlacesPhone: Story = { ...PHONE, args: { parking: 80 } };
