import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SiteBrand } from './site-brand';

const meta: Meta<typeof SiteBrand> = { component: SiteBrand };

export default meta;

export const Default: StoryObj<typeof SiteBrand> = {};
