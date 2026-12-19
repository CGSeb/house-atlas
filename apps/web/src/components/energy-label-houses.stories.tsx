import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { Neighbourhood } from '@house-atlas/shared';
import { EnergyLabelHouses } from './energy-label-houses';

const meta: Meta<typeof EnergyLabelHouses> = {
  component: EnergyLabelHouses,
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <div className="grid bg-sky min-[720px]:grid-cols-2">
      <div className="hidden min-[720px]:block" />
      <div className="pt-8">
        <EnergyLabelHouses {...args} />
      </div>
    </div>
  ),
};

export default meta;

type Story = StoryObj<typeof EnergyLabelHouses>;

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

const LE_CHATEAU: Neighbourhood['energyLabels'] = {
  diagnoses: 581,
  counts: [
    { label: 'A', count: 31 },
    { label: 'B', count: 160 },
    { label: 'C', count: 282 },
    { label: 'D', count: 75 },
    { label: 'E', count: 27 },
    { label: 'F', count: 3 },
    { label: 'G', count: 3 },
  ],
};

const WITH_ZERO: Neighbourhood['energyLabels'] = {
  diagnoses: 485,
  counts: [
    { label: 'A', count: 0 },
    { label: 'B', count: 12 },
    { label: 'C', count: 96 },
    { label: 'D', count: 210 },
    { label: 'E', count: 160 },
    { label: 'F', count: 0 },
    { label: 'G', count: 7 },
  ],
};

export const LeChateauWide: Story = {
  globals: WIDE,
  args: { energyLabels: LE_CHATEAU },
};

export const LeChateauPhone: Story = {
  globals: PHONE,
  args: { energyLabels: LE_CHATEAU },
};

export const WithZeroWide: Story = {
  globals: WIDE,
  args: { energyLabels: WITH_ZERO },
};

export const WithZeroPhone: Story = {
  globals: PHONE,
  args: { energyLabels: WITH_ZERO },
};
