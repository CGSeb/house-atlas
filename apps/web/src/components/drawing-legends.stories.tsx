import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { DrawingLegend, LegendItem } from '@/lib/drawing-legends';
import { type Drawing, DrawingLegends } from './drawing-legends';

function NeutralArt() {
  return (
    <svg width="100%" height="100%">
      <rect
        x="35%"
        y="30%"
        width="30%"
        height="50%"
        fill="var(--surface-raised)"
        stroke="var(--foreground)"
        strokeWidth={2}
      />
    </svg>
  );
}

const DRAWING: Drawing = {
  wide: { height: 420, art: <NeutralArt /> },
  phone: { height: 260, art: <NeutralArt /> },
  backdrop: <div className="size-full bg-sky" />,
};

function legend(
  index: number,
  name: string,
  value: string,
  place: DrawingLegend['place'],
): DrawingLegend {
  const pointX = place.x < 0.5 ? 0.35 : 0.65;
  const pointY = Math.round(140 + (place.y / 420) * 180);
  return {
    id: `legende-${index}`,
    name,
    value,
    explanation: (
      <p>
        L’explication de la légende {index} : ce que veut dire « {value} ».
      </p>
    ),
    place,
    point:
      place.edge === 'bottom' ? { x: 0.5, y: 336 } : { x: pointX, y: pointY },
    phonePoint: {
      x: place.edge === 'bottom' ? 0.5 : pointX,
      y: Math.round(pointY * 0.6),
    },
  };
}

const SEVEN: DrawingLegend[] = [
  legend(1, 'Solaire thermique', 'Favorable', { x: 0.02, y: 60, edge: 'left' }),
  legend(2, 'Géothermie sur sondes', 'Défavorable', {
    x: 0.02,
    y: 200,
    edge: 'left',
  }),
  legend(3, 'Patrimoine', 'Aucune protection', {
    x: 0.02,
    y: 340,
    edge: 'left',
  }),
  legend(4, 'Réseau de chaleur', 'Aucun repéré', {
    x: 0.98,
    y: 60,
    edge: 'right',
  }),
  legend(5, 'Géothermie sur nappe', 'Favorable', {
    x: 0.98,
    y: 200,
    edge: 'right',
  }),
  legend(6, 'Toiture', 'Plate', { x: 0.98, y: 340, edge: 'right' }),
  legend(7, 'Sol', 'Argileux', { x: 0.5, y: 410, edge: 'bottom' }),
];

function pick(...indexes: number[]): DrawingLegend[] {
  return SEVEN.filter((_, index) => indexes.includes(index + 1));
}

const LONG_VALUES: DrawingLegend[] = [
  legend(
    1,
    'Réseau de chaleur urbain le plus proche',
    'Aucun réseau repéré à moins de 500 mètres',
    { x: 0.02, y: 80, edge: 'left' },
  ),
  legend(
    2,
    'Géothermie sur sondes verticales',
    'Défavorable, la nappe est trop profonde',
    { x: 0.98, y: 80, edge: 'right' },
  ),
  legend(
    3,
    'Monument historique',
    'Dans le périmètre de l’église Saint-Martin',
    { x: 0.02, y: 300, edge: 'left' },
  ),
];

const GROUPS: LegendItem[] = [
  {
    title: 'Ce qu’on sait à l’adresse',
    shortTitle: 'À l’adresse',
    place: { x: 0.02, y: 16 },
    phonePlace: { x: 0.03, y: 8 },
  },
  ...pick(2, 3),
  {
    title: 'Ce qu’on sait pour la commune',
    shortTitle: 'Dans la commune',
    place: { x: 0.6, y: 16 },
    phonePlace: { x: 0.55, y: 8 },
  },
  ...pick(5, 6),
];

const meta: Meta<typeof DrawingLegends> = {
  component: DrawingLegends,
  parameters: { layout: 'fullscreen' },
  args: { drawing: DRAWING },
};

export default meta;

type Story = StoryObj<typeof DrawingLegends>;

export const TwoLegends: Story = { args: { items: pick(1, 4) } };

export const FiveLegends: Story = { args: { items: pick(1, 2, 4, 5, 7) } };

export const SevenLegends: Story = { args: { items: SEVEN } };

export const OpeningOnAnotherLegend: Story = {
  args: { items: SEVEN, openingId: 'legende-5' },
};

export const LongValues: Story = { args: { items: LONG_VALUES } };

export const Groups: Story = { args: { items: GROUPS } };

export const OnAPhone: Story = {
  args: { items: GROUPS },
  globals: { viewport: { value: 'phone' } },
};
