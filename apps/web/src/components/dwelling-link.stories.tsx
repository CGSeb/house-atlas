import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DwellingLink } from './dwelling-link';

const meta: Meta<typeof DwellingLink> = { component: DwellingLink };

export default meta;

type Story = StoryObj<typeof DwellingLink>;

export const ToASheet: Story = { args: { addressId: '31044_0329_00018' } };

export const ToAHouse: Story = {
  args: { addressId: '31044_0405_00017', label: 'Ouvrir la maison' },
};
