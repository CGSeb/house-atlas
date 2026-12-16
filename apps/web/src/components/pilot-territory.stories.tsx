import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PilotTerritory } from './pilot-territory';

const meta: Meta<typeof PilotTerritory> = {
  component: PilotTerritory,
  parameters: { layout: 'fullscreen' },
  args: {
    territory: {
      neighbourhoods: 3,
      buildings: 7186,
      diagnoses: 4108,
      outline: {
        viewBox: '0 0 300 200',
        zones: [
          {
            code: '310440101',
            name: 'Centre',
            path: 'M 0 0 L 100 0 L 100 200 L 0 200 Z',
          },
          {
            code: '310440102',
            name: 'La Plaine',
            path: 'M 100 0 L 200 0 L 200 200 L 100 200 Z',
          },
          {
            code: '314110000',
            name: 'Pechbusque',
            path: 'M 200 0 L 300 0 L 300 200 L 200 200 Z',
          },
        ],
      },
    },
  },
};

export default meta;

type Story = StoryObj<typeof PilotTerritory>;

export const OnALargeScreen: Story = {};
export const OnAPhone: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
export const Unavailable: Story = { args: { territory: null } };
export const Loading: Story = { args: { territory: 'loading' } };
