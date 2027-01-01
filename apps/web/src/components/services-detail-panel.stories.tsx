import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ServicesDetailPanel } from './services-detail-panel';

const meta: Meta<typeof ServicesDetailPanel> = {
  component: ServicesDetailPanel,
  parameters: { layout: 'fullscreen' },
  args: {
    name: 'Arrêt de bus Mapad',
    value: '230 m',
    explanation: (
      <>
        <p>Bus 72, ligne L1.</p>
        <p>Le service le plus proche de la maison.</p>
      </>
    ),
  },
};
export default meta;
type Story = StoryObj<typeof ServicesDetailPanel>;

export const Default: Story = {};

export const LongDetail: Story = {
  args: {
    name: 'École élémentaire Marie Laurencin',
    value: '600 m',
    explanation: (
      <>
        {Array.from({ length: 24 }, (_, index) => (
          <p key={index}>
            Ligne {index + 1} : le détail est plus haut que l’espace disponible
            sous les onglets et se lit dans le panneau.
          </p>
        ))}
      </>
    ),
  },
};
