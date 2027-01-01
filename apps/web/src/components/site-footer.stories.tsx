import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SiteFooter } from './site-footer';

const meta: Meta<typeof SiteFooter> = {
  component: SiteFooter,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof SiteFooter>;

export const Default: Story = {};
export const OnTheSourcesPage: Story = { args: { onSources: true } };
