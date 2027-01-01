import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import type { LegendRow } from '@/lib/drawing-legends';
import { LegendList } from './legend-list';

const NUMBERED: LegendRow[] = [
  {
    id: 'solaire',
    number: 1,
    name: 'Solaire thermique',
    value: 'Favorable',
    explanation:
      'Des capteurs sur le toit peuvent chauffer l’eau de la maison.',
  },
  {
    id: 'sondes',
    number: 2,
    name: 'Géothermie sur sondes',
    value: 'Favorable',
    explanation: 'Des sondes dans le sol peuvent chauffer la maison.',
  },
  {
    id: 'reseau',
    number: 3,
    name: 'Réseau de chaleur',
    value: 'Aucun repéré',
    explanation: 'Aucun réseau de chaleur n’est repéré près d’ici.',
  },
];

const SERVICES: LegendRow[] = [
  {
    id: 'medecin',
    name: 'Médecin',
    category: 'Santé',
    color: 'var(--tone-health)',
    value: '240 m',
    explanation: 'Le cabinet de médecine générale le plus proche.',
  },
  {
    id: 'bus',
    name: 'Arrêt de bus Mapad',
    category: 'Transports',
    color: 'var(--tone-transport)',
    value: '230 m',
    explanation: 'Bus 72. C’est le service le plus proche de la maison.',
  },
  {
    id: 'boulangerie',
    name: 'Boulangerie',
    category: 'Commerces et services',
    color: 'var(--tone-shops)',
    value: '490 m',
    explanation: 'La boulangerie la plus proche.',
  },
  {
    id: 'ecole',
    name: 'École élémentaire',
    category: 'Éducation',
    color: 'var(--tone-education)',
    value: '600 m',
    explanation: 'L’école la plus proche n’est pas forcément celle du secteur.',
  },
];

function ChoosableList({ rows }: { rows: readonly LegendRow[] }) {
  const [selected, setSelected] = useState(rows[0]?.id);
  return (
    <div className="w-[390px]">
      <LegendList rows={rows} selected={selected} onChoose={setSelected} />
    </div>
  );
}

const meta: Meta<typeof ChoosableList> = {
  component: ChoosableList,
};

export default meta;

type Story = StoryObj<typeof ChoosableList>;

export const Numbered: Story = { args: { rows: NUMBERED } };

export const OnItsOwn: Story = { args: { rows: SERVICES } };
