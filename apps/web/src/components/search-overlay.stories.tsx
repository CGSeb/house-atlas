import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { createRef } from 'react';
import { SearchOverlay } from './search-overlay';

const meta: Meta<typeof SearchOverlay> = {
  component: SearchOverlay,
  parameters: { layout: 'fullscreen' },
  args: {
    overlay: { open: true, panel: createRef(), close: () => undefined },
    onSelectAddress: () => undefined,
  },
};

export default meta;

type Story = StoryObj<typeof SearchOverlay>;

export const Open: Story = {};
export const OpenOnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
};
export const ClosedInline: Story = {
  args: {
    overlay: { open: false, panel: createRef(), close: () => undefined },
    closedClassName: 'max-w-[520px] p-4',
  },
};
