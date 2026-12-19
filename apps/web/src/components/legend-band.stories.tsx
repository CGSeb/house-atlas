import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { LegendBand } from './legend-band';

const meta: Meta<typeof LegendBand> = {
  component: LegendBand,
  parameters: { layout: 'fullscreen' },
  args: {
    name: 'Solaire thermique',
    value: 'Favorable',
    explanation:
      'Des capteurs sur le toit peuvent chauffer l’eau de la maison.',
  },
};

export default meta;

type Story = StoryObj<typeof LegendBand>;

export const Sentence: Story = {};

export const FreeContent: Story = {
  args: {
    name: 'Arrêt de bus Mapad',
    value: '230 m',
    explanation: (
      <>
        <p>C’est le service le plus proche de la maison.</p>
        <ul className="flex gap-1">
          <li className="rounded bg-line-bus px-1.5 text-xs font-semibold text-line-text">
            72
          </li>
          <li className="rounded bg-line-metro px-1.5 text-xs font-semibold text-line-text">
            A
          </li>
        </ul>
      </>
    ),
  },
};
