import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { TerritoryBand } from './territory-band';

const meta: Meta<typeof TerritoryBand> = {
  component: TerritoryBand,
  parameters: { layout: 'fullscreen' },
  args: {
    territory: {
      neighbourhoods: 9,
      buildings: 7186,
      diagnoses: 4108,
      outline: null,
    },
  },
};

export default meta;

type Story = StoryObj<typeof TerritoryBand>;

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

export const Wide: Story = { globals: WIDE };
export const Phone: Story = { globals: PHONE };
export const Loading: Story = { args: { territory: 'loading' }, globals: WIDE };
export const Unavailable: Story = {
  args: { territory: null },
  globals: PHONE,
};
