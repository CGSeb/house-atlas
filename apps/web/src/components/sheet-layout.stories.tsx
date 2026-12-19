import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { ComponentProps } from 'react';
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

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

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

export const DesktopWithAlert: Story = { args: floreal, globals: WIDE };
export const PhoneWithAlert: Story = { args: floreal, globals: PHONE };
export const DesktopWithoutAlert: Story = {
  args: withoutAlert,
  globals: WIDE,
};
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
  globals: WIDE,
};
export const WithoutBuilding: Story = {
  args: withoutBuilding,
  globals: WIDE,
};
export const PhoneWithoutBuilding: Story = {
  args: withoutBuilding,
  globals: PHONE,
};

const edgeToEdge = {
  ...floreal,
  tabs: floreal.tabs.map((tab) =>
    tab.id === 'energie'
      ? {
          ...tab,
          edgeToEdge: true,
          panel: (
            <Section
              title="Énergie"
              edgeToEdge
              source={{
                name: 'Source de démonstration',
                date: '18/11/2026',
                details: 'Texte complet de la source.',
              }}
            >
              <figure
                aria-label="Dessin de démonstration d’un bord à l’autre"
                className="h-72 w-full bg-sky"
              />
            </Section>
          ),
        }
      : tab,
  ),
};

export const DesktopEdgeToEdgeBlock: Story = {
  args: edgeToEdge,
  globals: WIDE,
};
export const PhoneEdgeToEdgeBlock: Story = {
  args: edgeToEdge,
  globals: PHONE,
};
