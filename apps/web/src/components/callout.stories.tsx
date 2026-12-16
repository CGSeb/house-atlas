import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Building2 } from 'lucide-react';
import { Callout } from './callout';

const meta: Meta<typeof Callout> = {
  component: Callout,
  args: {
    icon: Building2,
    tone: 'building',
    children: (
      <>
        <p>Ces informations portent sur un ensemble de 3 bâtiments accolés.</p>
        <p className="text-sm text-muted">Identifiant RNB FNAQG9CSMXXT</p>
      </>
    ),
  },
};

export default meta;

type Story = StoryObj<typeof Callout>;

export const AttachedBuildings: Story = {};
export const InDark: Story = { globals: { theme: 'dark' } };
export const OnAPhone: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
