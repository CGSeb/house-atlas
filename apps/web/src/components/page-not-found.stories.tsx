import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { PageNotFound } from './page-not-found';

const meta: Meta<typeof PageNotFound> = {
  component: PageNotFound,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof PageNotFound>;

export const OnALargeScreen: Story = {};
export const OnAPhone: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
