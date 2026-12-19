import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { Building } from '@house-atlas/shared';
import { BuildingPanel } from './building-panel';

const meta: Meta<typeof BuildingPanel> = {
  component: BuildingPanel,
  args: { onClose: () => undefined },
  decorators: [
    (Story) => (
      <div className="relative h-160 w-100">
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

const house: Building = {
  rnbId: '1K3ZEF251TEQ',
  energyLabel: 'D',
  constructionYear: 2000,
  height: 3.3,
  levelCount: 1,
  diagnosisDate: '2023-04-18',
  usage: 'individualHousing',
  addresses: [address(14)],
};

const ready = (building: Partial<Building>) => ({
  selection: {
    status: 'ready' as const,
    building: { ...house, ...building },
  },
});

export const House: Story = { args: ready({}) };

export const SeveralAddresses: Story = {
  args: ready({ addresses: [address(14), address(16), address(18)] }),
};

export const BlockOfFlats: Story = {
  args: ready({ usage: 'collectiveHousing', energyLabel: 'G' }),
};

export const UnknownUsage: Story = {
  args: ready({ usage: null, energyLabel: 'A' }),
};

export const UndatedDiagnosis: Story = {
  args: ready({ diagnosisDate: null, energyLabel: 'B' }),
};

export const WithoutDiagnosis: Story = {
  args: ready({
    energyLabel: null,
    diagnosisDate: null,
    constructionYear: null,
    height: null,
    levelCount: null,
  }),
};

export const WithoutAddress: Story = {
  args: ready({ rnbId: '129FH1SAP811', usage: null, addresses: [] }),
};

export const HeightFromLevels: Story = {
  args: ready({ energyLabel: 'C', height: null, levelCount: 3 }),
};

export const Loading: Story = {
  args: { selection: { status: 'loading', rnbId: '1K3ZEF251TEQ' } },
};

export const Unavailable: Story = {
  args: { selection: { status: 'error', rnbId: '1K3ZEF251TEQ' } },
};
