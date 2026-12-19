import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { BuildingPanel } from './building-panel';

const meta: Meta<typeof BuildingPanel> = {
  component: BuildingPanel,
  args: { onClose: () => undefined },
  decorators: [
    (Story) => (
      <div className="relative h-64 w-88">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof BuildingPanel>;

const address = (number: number) => ({
  id: `31044_0329_000${number}`,
  label: `${number} Rue Floréal, 31130 Balma`,
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.4953,
  latitude: 43.6142,
});

export const WithDiagnosis: Story = {
  args: {
    selection: {
      status: 'ready',
      building: {
        rnbId: '1K3ZEF251TEQ',
        energyLabel: 'D',
        constructionYear: 2000,
        height: 7.5,
        levelCount: 2,
        diagnosisDate: null,
        usage: null,
        addresses: [address(14), address(16), address(18)],
      },
    },
  },
};

export const WithoutDiagnosis: Story = {
  args: {
    selection: {
      status: 'ready',
      building: {
        rnbId: '129FH1SAP811',
        energyLabel: null,
        constructionYear: null,
        height: null,
        levelCount: null,
        diagnosisDate: null,
        usage: null,
        addresses: [],
      },
    },
  },
};

export const HeightFromLevels: Story = {
  args: {
    selection: {
      status: 'ready',
      building: {
        rnbId: '1K3ZEF251TEQ',
        energyLabel: 'C',
        constructionYear: 1985,
        height: null,
        levelCount: 3,
        diagnosisDate: null,
        usage: null,
        addresses: [address(12)],
      },
    },
  },
};

export const Loading: Story = {
  args: { selection: { status: 'loading', rnbId: '1K3ZEF251TEQ' } },
};

export const Unavailable: Story = {
  args: { selection: { status: 'error', rnbId: '1K3ZEF251TEQ' } },
};
