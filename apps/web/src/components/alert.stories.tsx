import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CloudOff, TriangleAlert } from 'lucide-react';
import { Alert } from './alert';

const meta: Meta<typeof Alert> = { component: Alert };

export default meta;

type Story = StoryObj<typeof Alert>;

export const WithLink: Story = {
  args: {
    icon: TriangleAlert,
    children: 'Exposition forte au retrait-gonflement des argiles.',
    link: { href: '#risques', label: 'Voir les risques' },
  },
};
export const Announced: Story = {
  args: {
    icon: CloudOff,
    announce: true,
    children:
      'Le service est momentanément indisponible : certaines informations peuvent manquer.',
  },
};
