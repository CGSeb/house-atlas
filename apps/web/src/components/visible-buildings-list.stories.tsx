import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { VisibleBuildingsList } from './visible-buildings-list';

const meta: Meta<typeof VisibleBuildingsList> = {
  component: VisibleBuildingsList,
  args: {
    onChoose: () => undefined,
    onClose: () => undefined,
    selectedRnbId: null,
  },
  decorators: [
    (Story) => (
      <div className="w-100 bg-surface-raised">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof VisibleBuildingsList>;

const buildings = [
  { rnbId: '1K3ZEF251TEQ', energyLabel: 'D' },
  { rnbId: '129FH1SAP811', energyLabel: null },
  { rnbId: 'RACXED55BWZ2', energyLabel: 'B' },
];

const addressOf = (rnbId: string): string | null =>
  rnbId === '1K3ZEF251TEQ' ? '14 Rue Floréal, 31130 Balma' : null;

export const Several: Story = { args: { buildings, addressOf } };

export const WithSelection: Story = {
  args: { buildings, addressOf, selectedRnbId: '129FH1SAP811' },
};

export const AddressesUnknown: Story = { args: { buildings } };

export const AtTheLimit: Story = {
  args: {
    buildings: Array.from({ length: 20 }, (_, index) => ({
      rnbId: `RNB${String(index).padStart(9, '0')}`,
      energyLabel: 'ABCDEFG'.charAt(index % 7),
    })),
  },
};

export const One: Story = { args: { buildings: buildings.slice(0, 1) } };
