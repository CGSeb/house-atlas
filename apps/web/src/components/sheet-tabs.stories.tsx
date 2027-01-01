import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { type SheetEntry, SheetTabs, panelId } from './sheet-tabs';

const ENTRIES: readonly SheetEntry[] = [
  { id: 'energie', label: 'Énergie' },
  { id: 'batiment', label: 'Bâtiment' },
  { id: 'renovation', label: 'Rénovation' },
  { id: 'copropriete', label: 'Copropriété' },
  { id: 'services', label: 'Services' },
  { id: 'risques', label: 'Risques' },
  { id: 'quartier', label: 'Quartier' },
  { id: 'references', label: 'Références' },
];

function ChoosableTabs() {
  const [selected, setSelected] = useState('risques');
  return (
    <>
      <SheetTabs entries={ENTRIES} selected={selected} onChoose={setSelected} />
      {ENTRIES.map(({ id, label }) => (
        <div
          key={id}
          role="tabpanel"
          id={panelId(id)}
          aria-label={label}
          hidden={id !== selected}
        />
      ))}
    </>
  );
}

const meta: Meta<typeof ChoosableTabs> = {
  component: ChoosableTabs,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof ChoosableTabs>;

export const Desktop: Story = {
  globals: { viewport: { value: 'wide', isRotated: false } },
};
export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
};
