import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Section } from './section';

const meta: Meta<typeof Section> = { component: Section };

export default meta;

type Story = StoryObj<typeof Section>;

export const WithSource: Story = {
  args: {
    title: 'Logement et énergie',
    lede: 'Ce que dit le diagnostic de performance énergétique.',
    children: 'Étiquette énergie D, 79 m², maison.',
    source: {
      name: 'DPE – ADEME',
      date: '20/11/2026',
      details: 'Base publique des DPE de l’ADEME, mise à jour le 20/11/2026.',
    },
  },
};
export const WithoutSource: Story = {
  args: { title: 'Références', children: 'Parcelle 31044000AB0123.' },
};
