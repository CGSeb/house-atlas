import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { ComponentProps } from 'react';
import { ENERGY_COLORS, NO_LABEL_COLOR } from '@/lib/energy-labels';
import { DwellingSummary } from './dwelling-summary';
import { Section } from './section';
import { type SheetCrumbs, SheetHeader } from './sheet-header';
import { SheetLayout } from './sheet-layout';

type Summary = ComponentProps<typeof DwellingSummary>;

const ENTRIES = [
  { id: 'energie', label: 'Énergie' },
  { id: 'batiment', label: 'Bâtiment' },
  { id: 'copropriete', label: 'Copropriété' },
  { id: 'services', label: 'Services' },
  { id: 'risques', label: 'Risques' },
  { id: 'references', label: 'Références' },
];

const CLAY_ALERT = {
  text: 'Exposition forte au retrait-gonflement des argiles à cette adresse : le sol peut bouger et fissurer les maisons.',
  href: '#risques',
  linkLabel: 'Voir les risques',
} as const;

const NO_DIAGNOSIS = {
  energy: { label: null, missing: 'Aucun DPE publié' },
  climate: { label: null, missing: 'Aucun DPE publié' },
} as const;

const FLOREAL: Summary = {
  alerts: [CLAY_ALERT],
  energy: {
    label: 'D',
    missing: 'Étiquette non renseignée',
    detail: 'DPE du 18/04/2023',
  },
  climate: { label: 'D', missing: 'Étiquette non renseignée' },
  figures: [
    { title: 'Logement', value: '79 m²', context: 'Maison' },
    { title: 'Construction', value: '2000', context: '2 niveaux' },
    {
      title: 'Transport le plus proche',
      value: '230 m',
      context: 'Bus · Mapad',
    },
  ],
};

const FIFTEEN_FLOREAL: Summary = {
  alerts: [CLAY_ALERT],
  ...NO_DIAGNOSIS,
  figures: [
    { title: 'Logement', value: 'Surface non renseignée', missing: true },
    { title: 'Construction', value: '2000', context: '1 niveau' },
    {
      title: 'Transport le plus proche',
      value: '210 m',
      context: 'Bus · Mapad',
    },
  ],
};

const PECHBUSQUE: Summary = {
  alerts: [CLAY_ALERT],
  ...NO_DIAGNOSIS,
  figures: [
    { title: 'Logement', value: 'Surface non renseignée', missing: true },
    { title: 'Construction', value: 'Année inconnue', missing: true },
    {
      title: 'Transport le plus proche',
      value: '2,0 km',
      context: 'Bus · Mairie Auzeville',
    },
  ],
};

const BUILDINGS = [
  { x: 20, y: 30, label: 'D' },
  { x: 110, y: 20, label: 'C' },
  { x: 200, y: 40, label: 'E' },
  { x: 40, y: 130, label: 'B' },
  { x: 190, y: 140, label: 'F' },
] as const;

function SituationPreview({ outlined }: { outlined: boolean }) {
  return (
    <figure
      aria-label={
        outlined
          ? 'Petite carte : le bâtiment de l’adresse, encadré, parmi les bâtiments coloriés par leur étiquette énergie'
          : 'Petite carte : l’adresse, marquée, parmi les bâtiments coloriés par leur étiquette énergie'
      }
      className="h-56 w-full overflow-hidden rounded-xl border border-border bg-surface-sunken"
    >
      <svg viewBox="0 0 288 224" className="h-full w-full" aria-hidden>
        {BUILDINGS.map(({ x, y, label }) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width={70}
            height={50}
            fill={ENERGY_COLORS[label]}
          />
        ))}
        <rect x={115} y={95} width={60} height={45} fill={NO_LABEL_COLOR} />
        {outlined ? (
          <rect
            x={110}
            y={90}
            width={70}
            height={55}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={4}
          />
        ) : null}
        <circle cx={145} cy={117} r={8} fill="var(--accent)" />
      </svg>
    </figure>
  );
}

interface SheetState {
  title: string;
  summaryLine: string;
  crumbs: SheetCrumbs;
  position: { latitude: number; longitude: number };
  summary: Summary;
  building: string;
}

function sheet({
  title,
  summaryLine,
  crumbs,
  position,
  summary,
  building,
}: SheetState): ComponentProps<typeof SheetLayout> {
  return {
    header: (
      <SheetHeader
        title={title}
        summary={summaryLine}
        crumbs={crumbs}
        position={position}
      />
    ),
    summary: <DwellingSummary {...summary} />,
    map: <SituationPreview outlined={building !== 'Aucun bâtiment rattaché'} />,
    tabs: ENTRIES.map(({ id, label }) => ({
      id,
      label,
      panel: (
        <Section
          title={label}
          source={{
            name: 'Source de démonstration',
            date: '18/11/2026',
            details: 'Texte complet de la source.',
          }}
        >
          <p className="text-sm">
            {id === 'batiment' ? building : `Contenu du bloc ${label}.`}
          </p>
        </Section>
      ),
    })),
  };
}

const meta: Meta<typeof SheetLayout> = {
  component: SheetLayout,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof SheetLayout>;

const PHONE = { viewport: { value: 'mobile1', isRotated: false } };

const LE_CHATEAU: SheetCrumbs = {
  commune: { name: 'Balma', code: '31044' },
  neighbourhood: { name: 'Le Château', code: '310440104' },
};

const floreal = sheet({
  title: '18 Rue Floréal, 31130 Balma',
  summaryLine: 'Maison de 79 m² · construite en 2000 · quartier Le Château',
  crumbs: LE_CHATEAU,
  position: { latitude: 43.61436, longitude: 1.49562 },
  summary: FLOREAL,
  building: 'Identifiant RNB 1K3ZEF251TEQ',
});

const withoutAlert = {
  ...floreal,
  summary: <DwellingSummary {...FLOREAL} alerts={[]} />,
};

const withoutBuilding = sheet({
  title: '49 Route des Pyrénées, 31320 Pechbusque',
  summaryLine: '',
  crumbs: {
    commune: { name: 'Pechbusque', code: '31411' },
    neighbourhood: null,
  },
  position: { latitude: 43.516535, longitude: 1.462488 },
  summary: PECHBUSQUE,
  building: 'Aucun bâtiment rattaché',
});

export const DesktopWithAlert: Story = { args: floreal };
export const PhoneWithAlert: Story = { args: floreal, globals: PHONE };
export const DesktopWithoutAlert: Story = { args: withoutAlert };
export const PhoneWithoutAlert: Story = {
  args: withoutAlert,
  globals: PHONE,
};
export const WithoutDiagnosis: Story = {
  args: sheet({
    title: '15 Rue Floréal, 31130 Balma',
    summaryLine: 'construit en 2000 · quartier Le Château',
    crumbs: LE_CHATEAU,
    position: { latitude: 43.61458, longitude: 1.49571 },
    summary: FIFTEEN_FLOREAL,
    building: 'Identifiant RNB 3JN41SNF92X2',
  }),
};
export const WithoutBuilding: Story = { args: withoutBuilding };
export const PhoneWithoutBuilding: Story = {
  args: withoutBuilding,
  globals: PHONE,
};
