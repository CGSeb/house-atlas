import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { RisksDrawing } from './risks-drawing';

const meta: Meta<typeof RisksDrawing> = {
  component: RisksDrawing,
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <figure>
      <RisksDrawing {...args} />
      <figcaption className="p-4">
        Les risques : à gauche ce qui est sous l’adresse, à droite ce qui
        concerne la commune.
      </figcaption>
    </figure>
  ),
};

export default meta;

type Story = StoryObj<typeof RisksDrawing>;

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

const MOCKUP = {
  home: 'house',
  cracks: true,
  risks: ['water', 'dam'],
} as const;

const FOUR_RISKS = {
  home: 'building',
  cracks: true,
  risks: ['sign', 'water', 'dam', 'sign'],
} as const;

const WITHOUT_RISK = { home: 'house', cracks: false, risks: [] } as const;

export const MockupWide: Story = {
  globals: WIDE,
  args: { ...MOCKUP, frame: 'wide' },
};

export const MockupPhone: Story = {
  globals: PHONE,
  args: { ...MOCKUP, frame: 'phone' },
};

export const FourRisksWide: Story = {
  globals: WIDE,
  args: { ...FOUR_RISKS, frame: 'wide' },
};

export const FourRisksPhone: Story = {
  globals: PHONE,
  args: { ...FOUR_RISKS, frame: 'phone' },
};

export const WithoutRiskWide: Story = {
  globals: WIDE,
  args: { ...WITHOUT_RISK, frame: 'wide' },
};

export const WithoutRiskPhone: Story = {
  globals: PHONE,
  args: { ...WITHOUT_RISK, frame: 'phone' },
};

export const BuildingWithoutCracksWide: Story = {
  globals: WIDE,
  args: { home: 'building', cracks: false, risks: ['sign'], frame: 'wide' },
};
