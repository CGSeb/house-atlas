import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SheetContents } from './sheet-contents';

const meta: Meta<typeof SheetContents> = {
  component: SheetContents,
  args: {
    entries: [
      { id: 'energie', label: 'Énergie' },
      { id: 'batiment', label: 'Bâtiment' },
      { id: 'copropriete', label: 'Copropriété' },
      { id: 'services', label: 'Services' },
      { id: 'risques', label: 'Risques' },
      { id: 'references', label: 'Références' },
    ],
  },
};

export default meta;

type Story = StoryObj<typeof SheetContents>;

export const Desktop: Story = {
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
};
export const Phone: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
