import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { LegendButton } from './legend-button';

const meta: Meta<typeof LegendButton> = {
  component: LegendButton,
  args: {
    name: 'Solaire thermique',
    value: 'Favorable',
    pressed: false,
    onPress: () => undefined,
  },
};

export default meta;

type Story = StoryObj<typeof LegendButton>;

export const Free: Story = {};

export const Chosen: Story = { args: { pressed: true } };

export const LongValue: Story = {
  args: {
    name: 'Réseau de chaleur urbain le plus proche',
    value: 'Aucun réseau repéré à moins de 500 mètres',
  },
};
