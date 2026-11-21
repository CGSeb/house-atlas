import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CalendarDays, Ruler } from 'lucide-react';
import { FactCard } from './fact-card';

const meta: Meta<typeof FactCard> = { component: FactCard };

export default meta;

type Story = StoryObj<typeof FactCard>;

export const WithDetail: Story = {
  args: {
    icon: CalendarDays,
    label: 'Date du DPE',
    value: '18/04/2023',
    detail: 'Établi pour ce logement',
  },
};
export const WithoutDetail: Story = {
  args: { icon: Ruler, label: 'Surface habitable', value: '79 m²' },
};
