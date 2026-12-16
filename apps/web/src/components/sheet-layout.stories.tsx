import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { ComponentProps } from 'react';
import { DwellingSummary } from './dwelling-summary';
import { Section } from './section';
import { SheetHeader } from './sheet-header';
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

const WITHOUT_DIAGNOSIS: Summary = {
  alerts: [CLAY_ALERT],
  energy: { label: null, missing: 'Aucun DPE publié' },
  climate: { label: null, missing: 'Aucun DPE publié' },
  figures: [
    { title: 'Logement', value: 'Surface non renseignée', missing: true },
    { title: 'Construction', value: 'Année inconnue', missing: true },
    {
      title: 'Transport le plus proche',
      value: '200 m',
      context: 'Bus · Mapad',
    },
  ],
};

interface SheetState {
  title: string;
  summaryLine: string;
  summary: Summary;
  building: string;
}

function sheet({
  title,
  summaryLine,
  summary,
  building,
}: SheetState): ComponentProps<typeof SheetLayout> {
  return {
    header: (
      <SheetHeader
        title={title}
        summary={summaryLine}
        crumbs={{
          commune: 'Balma',
          neighbourhood: { name: 'Le Château', code: '310440104' },
        }}
        position={{ latitude: 43.61436, longitude: 1.49562 }}
      />
    ),
    summary: <DwellingSummary {...summary} />,
    map: (
      <figure
        aria-label="Petite carte : situation de l’adresse"
        className="h-56 rounded-xl border border-border bg-surface-sunken"
      />
    ),
    entries: ENTRIES,
    children: ENTRIES.map(({ id, label }) => (
      <Section
        key={id}
        id={id}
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
    )),
  };
}

const meta: Meta<typeof SheetLayout> = {
  component: SheetLayout,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof SheetLayout>;

const PHONE = { viewport: { value: 'mobile1', isRotated: false } };

const floreal = sheet({
  title: '18 Rue Floréal, 31130 Balma',
  summaryLine: 'Maison de 79 m² · construite en 2000 · quartier Le Château',
  summary: FLOREAL,
  building: 'Identifiant RNB 1K3ZEF251TEQ',
});

const withoutAlert = sheet({
  title: '18 Rue Floréal, 31130 Balma',
  summaryLine: 'Maison de 79 m² · construite en 2000 · quartier Le Château',
  summary: { ...FLOREAL, alerts: [] },
  building: 'Identifiant RNB 1K3ZEF251TEQ',
});

const withoutBuilding = sheet({
  title: '2 Rue Floréal, 31130 Balma',
  summaryLine: 'quartier Le Château',
  summary: WITHOUT_DIAGNOSIS,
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
    title: '2 Rue Floréal, 31130 Balma',
    summaryLine: 'quartier Le Château',
    summary: WITHOUT_DIAGNOSIS,
    building: 'Identifiant RNB 1K3ZEF251TEQ',
  }),
};
export const WithoutBuilding: Story = { args: withoutBuilding };
export const PhoneWithoutBuilding: Story = {
  args: withoutBuilding,
  globals: PHONE,
};
