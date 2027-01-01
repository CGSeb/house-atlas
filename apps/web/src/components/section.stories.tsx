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
export const EdgeToEdge: Story = {
  args: {
    title: 'Rénovation',
    edgeToEdge: true,
    children: (
      <figure
        aria-label="Dessin de démonstration d’un bord à l’autre"
        className="h-48 w-full bg-sky"
      />
    ),
    source: {
      name: 'BDNB (CSTB)',
      date: '18/12/2026',
      details: 'Base de données nationale des bâtiments, CSTB.',
    },
  },
  parameters: { layout: 'fullscreen' },
};
export const EdgeToEdgeWithLede: Story = {
  args: {
    ...EdgeToEdge.args,
    lede: 'Le logement en coupe, d’un bord à l’autre de la fenêtre.',
  },
  parameters: { layout: 'fullscreen' },
};
