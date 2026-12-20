import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ReadingPanel } from './reading-panel';

const meta: Meta<typeof ReadingPanel> = {
  component: ReadingPanel,
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof ReadingPanel>;
const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };
const art = (
  <div className="absolute inset-0 bg-sky">
    <div className="absolute inset-x-1/4 top-[20%] bottom-1/4 border-2 border-foreground bg-facade" />
    <div className="absolute inset-x-0 bottom-0 h-1/4 border-t-8 border-grass bg-soil-middle" />
  </div>
);
const alerts = [
  { title: 'Sol argileux', sentence: 'Le sol peut bouger.', href: '#risques' },
  {
    title: 'Isolation',
    sentence: 'Les murs laissent passer le froid.',
    href: '#energie',
  },
  {
    title: 'Bruit',
    sentence: 'Une route passe à proximité.',
    href: '#quartier',
  },
  {
    title: 'Travaux',
    sentence: 'Le toit est à vérifier.',
    href: '#renovation',
  },
];
const args = {
  drawing: { wide: { height: 660, art }, phone: { height: 320, art } },
  markers: [
    {
      id: 'inside',
      name: 'Dedans',
      value: 'Une grande pièce',
      sentence: 'Elle donne sur le jardin.',
      source: 'Source : exemple',
      link: { tab: 'Énergie', href: '#energie' },
      wide: { x: 0.5, y: 360 },
      phone: { x: 0.5, y: 200 },
    },
    {
      id: 'roof',
      name: 'Le toit',
      value: 'Deux pentes',
      wide: { x: 0.5, y: 132 },
      phone: { x: 0.5, y: 64 },
    },
    {
      id: 'walls',
      name: 'Les murs',
      value: 'En pierre',
      wide: { x: 0.16, y: 260 },
      phone: { x: 0.18, y: 140 },
    },
    {
      id: 'street',
      name: 'La rue',
      value: 'Une impasse',
      wide: { x: 0.85, y: 260 },
      phone: { x: 0.84, y: 140 },
    },
    {
      id: 'soil',
      name: 'Le sol',
      value: 'De l’argile',
      wide: { x: 0.33, y: 560 },
      phone: { x: 0.4, y: 275 },
    },
  ],
  alerts: [],
  note: 'Exemple de quartier.',
};
export const NoAlertsWide = { globals: WIDE, args } satisfies Story;
export const NoAlertsPhone = { globals: PHONE, args } satisfies Story;
export const OneAlertWide = {
  globals: WIDE,
  args: { ...args, alerts: alerts.slice(0, 1) },
} satisfies Story;
export const OneAlertPhone = {
  ...OneAlertWide,
  globals: PHONE,
} satisfies Story;
export const FourAlertsWide = {
  globals: WIDE,
  args: { ...args, alerts },
} satisfies Story;
export const FourAlertsPhone = {
  ...FourAlertsWide,
  globals: PHONE,
} satisfies Story;
