import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { BuildingPanel } from './building-panel';

const meta: Meta<typeof BuildingPanel> = {
  component: BuildingPanel,
  args: { onClose: () => undefined },
  decorators: [
    (Story) => (
      <div className="relative h-56 w-80">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof BuildingPanel>;

export const WithDiagnosis: Story = {
  args: {
    building: {
      rnb_id: '1K3ZEF251TEQ',
      energy_label: 'D',
      construction_year: 2000,
    },
  },
};

export const WithoutDiagnosis: Story = {
  args: { building: { rnb_id: '129FH1SAP811' } },
};
