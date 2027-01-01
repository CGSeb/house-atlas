import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { FirstTabScene } from './first-tab-scene';

const meta: Meta<typeof FirstTabScene> = {
  component: FirstTabScene,
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <figure>
      <FirstTabScene {...args} />
      <figcaption className="p-4">
        {args.building.kind === 'house'
          ? 'La maison ouverte, posée sur son sol, avec son arrêt de bus.'
          : 'L’immeuble ouvert, posé sur son sol, avec son arrêt de bus.'}
      </figcaption>
    </figure>
  ),
};

export default meta;

type Story = StoryObj<typeof FirstTabScene>;

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

const HOUSE = { building: { kind: 'house' }, line: '72' } as const;
const CRACKED_HOUSE = { ...HOUSE, cracks: true } as const;
const building = (dwellings: number, levels?: number) =>
  ({ building: { kind: 'building', dwellings, levels }, line: '51' }) as const;

export const HouseWide: Story = {
  globals: WIDE,
  args: { ...HOUSE, framing: 'wide' },
};

export const HousePhone: Story = {
  globals: PHONE,
  args: { ...HOUSE, framing: 'phone' },
};

export const CrackedHouseWide: Story = {
  globals: WIDE,
  args: { ...CRACKED_HOUSE, framing: 'wide' },
};

export const CrackedHousePhone: Story = {
  globals: PHONE,
  args: { ...CRACKED_HOUSE, framing: 'phone' },
};

export const FourDwellingsWide: Story = {
  globals: WIDE,
  args: { ...building(4), framing: 'wide' },
};

export const FourDwellingsPhone: Story = {
  globals: PHONE,
  args: { ...building(4), framing: 'phone' },
};

export const ThirtyDwellingsWide: Story = {
  globals: WIDE,
  args: { ...building(30, 5), cracks: true, framing: 'wide' },
};

export const ThirtyDwellingsPhone: Story = {
  globals: PHONE,
  args: { ...building(30, 5), cracks: true, framing: 'phone' },
};

export const EightyDwellingsWide: Story = {
  globals: WIDE,
  args: { ...building(80), framing: 'wide' },
};

export const EightyDwellingsPhone: Story = {
  globals: PHONE,
  args: { ...building(80), framing: 'phone' },
};

export const BlankSignWide: Story = {
  globals: WIDE,
  args: { building: { kind: 'house' }, framing: 'wide' },
};

export const BlankSignPhone: Story = {
  globals: PHONE,
  args: { building: { kind: 'house' }, framing: 'phone' },
};
