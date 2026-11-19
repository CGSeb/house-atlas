import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { VisibleBuildingsList } from './visible-buildings-list';

const meta: Meta<typeof VisibleBuildingsList> = {
  component: VisibleBuildingsList,
  args: { onChoose: () => undefined, selectedRnbId: null, defaultOpen: true },
  decorators: [
    (Story) => (
      <div className="w-80">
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

export const Several: Story = { args: { buildings } };

export const WithSelection: Story = {
  args: { buildings, selectedRnbId: '129FH1SAP811' },
};

export const AtTheLimit: Story = {
  args: {
    buildings: Array.from({ length: 20 }, (_, index) => ({
      rnbId: `RNB${String(index).padStart(9, '0')}`,
      energyLabel: 'ABCDEFG'.charAt(index % 7),
    })),
  },
};

export const Empty: Story = { args: { buildings: [] } };

export const Closed: Story = { args: { buildings, defaultOpen: false } };
