import type { Preview } from '@storybook/nextjs-vite';
import { bricolageGrotesque } from '../src/lib/font';
import '../src/app/globals.css';
import { VIEWPORTS } from './viewports';

document.documentElement.classList.add(bricolageGrotesque.variable);

const preview: Preview = {
  parameters: {
    layout: 'centered',
    viewport: { options: VIEWPORTS },
  },
};

export default preview;
