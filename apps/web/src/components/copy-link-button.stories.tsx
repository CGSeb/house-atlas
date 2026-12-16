import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CopyLinkButton } from './copy-link-button';

const meta: Meta<typeof CopyLinkButton> = { component: CopyLinkButton };

export default meta;

type Story = StoryObj<typeof CopyLinkButton>;

export const Ready: Story = {};
