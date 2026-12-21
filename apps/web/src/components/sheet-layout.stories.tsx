import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { ComponentProps } from 'react';
import { Section } from './section';
import { type SummaryPiece, AddressHeader } from './address-header';
import { SheetLayout } from './sheet-layout';

const ENTRIES = [
  { id: 'maison', label: 'La maison' },
  { id: 'energie', label: 'Énergie' },
  { id: 'batiment', label: 'Bâtiment' },
  { id: 'copropriete', label: 'Copropriété' },
  { id: 'services', label: 'Services' },
  { id: 'risques', label: 'Risques' },
  { id: 'references', label: 'Références' },
];

interface SheetState {
  title: string;
  summaryLine: SummaryPiece[];
  position: { latitude: number; longitude: number };
  building: string;
}

function sheet({
  title,
  summaryLine,
  position,
  building,
}: SheetState): ComponentProps<typeof SheetLayout> {
  return {
    header: (
      <AddressHeader
        address={title}
        summary={summaryLine}
        onSelectAddress={() => undefined}
        position={position}
      />
    ),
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

const LE_CHATEAU: SummaryPiece[] = [
  { lead: 'quartier ', text: 'Le Château', href: '/quartiers/310440104' },
  { text: 'Balma', href: '/communes/31044' },
];

const floreal = sheet({
  title: '18 Rue Floréal',
  summaryLine: [
    { text: 'Maison de 79 m²' },
    { text: 'construite en 2000' },
    ...LE_CHATEAU,
  ],
  position: { latitude: 43.61436, longitude: 1.49562 },
  building: 'Identifiant RNB 1K3ZEF251TEQ',
});

const withoutBuilding = sheet({
  title: '49 Route des Pyrénées',
  summaryLine: [{ text: 'Pechbusque', href: '/communes/31411' }],
  position: { latitude: 43.516535, longitude: 1.462488 },
  building: 'Aucun bâtiment rattaché',
});

export const Desktop: Story = { args: floreal, globals: WIDE };
export const Phone: Story = { args: floreal, globals: PHONE };
export const WithoutDiagnosis: Story = {
  args: sheet({
    title: '15 Rue Floréal',
    summaryLine: [{ text: 'Construit en 2000' }, ...LE_CHATEAU],
    position: { latitude: 43.61458, longitude: 1.49571 },
    building: 'Identifiant RNB 3JN41SNF92X2',
  }),
  globals: WIDE,
};
export const WithoutBuildingDesktop: Story = {
  args: withoutBuilding,
  globals: WIDE,
};
export const WithoutBuildingPhone: Story = {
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
