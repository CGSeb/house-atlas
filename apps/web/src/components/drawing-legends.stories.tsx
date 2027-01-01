import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { FRAME_WIDTH } from '@/lib/cross-section';
import type { DrawingLegend, LegendItem } from '@/lib/drawing-legends';
import { CrossSectionScenery } from './cross-section-scenery';
import { type Drawing, DrawingLegends } from './drawing-legends';

function NeutralArt({ width, height }: { width: number; height: number }) {
  return (
    <svg width={width} height={height}>
      <rect
        x={width * 0.35}
        y={height * 0.3}
        width={width * 0.3}
        height={height * 0.5}
        fill="var(--surface-raised)"
        stroke="var(--foreground)"
        strokeWidth={2}
      />
    </svg>
  );
}

function neutralFraming(width: number, height: number): Drawing['wide'] {
  return {
    height,
    art: <NeutralArt width={width} height={height} />,
    backdrop: (
      <CrossSectionScenery
        width={width}
        height={height}
        ground={height * 0.8}
      />
    ),
  };
}

const DRAWING: Drawing = {
  wide: neutralFraming(FRAME_WIDTH.wide, 420),
  phone: neutralFraming(FRAME_WIDTH.phone, 260),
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
  legend(1, 'Solaire thermique', 'Favorable', { x: 0.11, y: 60, edge: 'left' }),
  legend(2, 'Géothermie sur sondes', 'Défavorable', {
    x: 0.11,
    y: 200,
    edge: 'left',
  }),
  legend(3, 'Patrimoine', 'Aucune protection', {
    x: 0.11,
    y: 340,
    edge: 'left',
  }),
  legend(4, 'Réseau de chaleur', 'Aucun repéré', {
    x: 0.89,
    y: 60,
    edge: 'right',
  }),
  legend(5, 'Géothermie sur nappe', 'Favorable', {
    x: 0.89,
    y: 200,
    edge: 'right',
  }),
  legend(6, 'Toiture', 'Plate', { x: 0.89, y: 340, edge: 'right' }),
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
    { x: 0.11, y: 80, edge: 'left' },
  ),
  legend(
    2,
    'Géothermie sur sondes verticales',
    'Défavorable, la nappe est trop profonde',
    { x: 0.89, y: 80, edge: 'right' },
  ),
  legend(
    3,
    'Monument historique',
    'Dans le périmètre de l’église Saint-Martin',
    { x: 0.11, y: 300, edge: 'left' },
  ),
];

const GROUPS: LegendItem[] = [
  {
    title: 'Ce qu’on sait à l’adresse',
    shortTitle: 'À l’adresse',
    place: { x: 0.11, y: 16 },
    phonePlace: { x: 0.06, y: 8 },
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
