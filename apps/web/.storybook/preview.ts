import type { Preview } from '@storybook/nextjs-vite';
import { MINIMAL_VIEWPORTS } from 'storybook/viewport';
import { bricolageGrotesque } from '../src/lib/font';
import '../src/app/globals.css';

document.documentElement.classList.add(bricolageGrotesque.variable);

const preview: Preview = {
  parameters: {
    layout: 'centered',
    viewport: {
      options: {
        ...MINIMAL_VIEWPORTS,
        wide: {
          name: 'Grand écran (1 280 px)',
          styles: { width: '1280px', height: '800px' },
          type: 'desktop',
        },
        phone: {
          name: 'Téléphone (390 px)',
          styles: { width: '390px', height: '844px' },
          type: 'mobile',
        },
      },
    },
  },
};

export default preview;
