import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SiteHeader } from './site-header';

const meta: Meta<typeof SiteHeader> = {
  component: SiteHeader,
  parameters: { layout: 'fullscreen' },
  args: { onSelectAddress: () => undefined },
};

export default meta;

type Story = StoryObj<typeof SiteHeader>;

export const OnASheet: Story = {};
export const OnTheMap: Story = {
  args: {
    brandAsHeading: true,
    prefill: {
      key: 1,
      value: { query: '14 Rue Floréal, 31130 Balma', hint: '+3 adresses' },
    },
  },
};
export const OnTheHome: Story = { args: { onSelectAddress: undefined } };
