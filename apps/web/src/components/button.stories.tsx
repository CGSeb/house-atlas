import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button } from './button';

const meta: Meta<typeof Button> = { component: Button };

export default meta;

type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: { variant: 'primary', children: 'Ouvrir la fiche' },
};
export const Secondary: Story = {
  args: { variant: 'secondary', children: 'Voir sur la carte' },
};
export const Quiet: Story = { args: { variant: 'quiet', children: 'Fermer' } };
export const Kinds: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary">Ouvrir la fiche</Button>
      <Button variant="secondary">Voir sur la carte</Button>
      <Button variant="quiet">Fermer</Button>
    </div>
  ),
};
