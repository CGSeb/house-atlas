import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SourceDisclosure } from './source-disclosure';

const meta: Meta<typeof SourceDisclosure> = { component: SourceDisclosure };

export default meta;

type Story = StoryObj<typeof SourceDisclosure>;

export const Folded: Story = {
  args: {
    name: 'DPE – ADEME',
    date: '20/11/2026',
    children:
      'Diagnostics de performance énergétique des logements, base publique de l’ADEME, mise à jour le 20/11/2026.',
  },
};
