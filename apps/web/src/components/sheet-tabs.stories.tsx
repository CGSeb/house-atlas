import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { type SheetEntry, SheetTabs, panelId } from './sheet-tabs';

const ENTRIES: readonly SheetEntry[] = [
  { id: 'energie', label: 'Énergie' },
  { id: 'batiment', label: 'Bâtiment' },
  { id: 'copropriete', label: 'Copropriété' },
  { id: 'services', label: 'Services' },
  { id: 'risques', label: 'Risques' },
  { id: 'references', label: 'Références' },
];

function ChoosableTabs({ vertical }: { vertical: boolean }) {
  const [selected, setSelected] = useState('risques');
  return (
    <>
      <SheetTabs
        entries={ENTRIES}
        selected={selected}
        vertical={vertical}
        onChoose={setSelected}
      />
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
};

export default meta;

type Story = StoryObj<typeof ChoosableTabs>;

export const Desktop: Story = {
  args: { vertical: true },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
};
export const Phone: Story = {
  args: { vertical: false },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
