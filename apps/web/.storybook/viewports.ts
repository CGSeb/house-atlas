import { MINIMAL_VIEWPORTS } from 'storybook/viewport';

export const VIEWPORTS = {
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
} as const;
