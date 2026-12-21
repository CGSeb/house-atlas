import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { Cable, Service } from '@/lib/service-streets';
import { ServiceStreets } from './service-streets';
import { SheetLayout } from './sheet-layout';
const meta: Meta<typeof ServiceStreets> = {
  component: ServiceStreets,
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <section aria-label="Services à proximité">
      <ServiceStreets {...args} />
    </section>
  ),
};
export default meta;
type Story = StoryObj<typeof ServiceStreets>;
const wide = { viewport: { value: 'wide', isRotated: false } };
const phone = { viewport: { value: 'phone', isRotated: false } };
const cable = {
  id: 'internet',
  name: 'Internet, sous la rue',
  value: 'Fibre disponible',
  explanation: '1 Gbit/s et plus, 5 opérateurs.',
  dashed: true,
};
function caption(name: string, longName: string, metres: number) {
  const value =
    metres < 1000
      ? metres + ' m'
      : (metres / 1000).toLocaleString('fr-FR') + ' km';
  return {
    name,
    longName,
    id: longName,
    metres,
    value,
    explanation: longName + ' à ' + value + ' à vol d’oiseau.',
  };
}
const services: Service[] = [
  {
    category: 'transport',
    kind: 'stop',
    lines: ['72'],
    ...caption('Bus', 'Arrêt de bus Mapad', 230),
    explanation: 'Bus 72. C’est le service le plus proche de la maison.',
  },
  {
    category: 'transport',
    kind: 'station',
    lines: ['A'],
    ...caption('Métro', 'Métro Argoulets', 1900),
  },
  {
    category: 'transport',
    kind: 'rail',
    ...caption('Gare', 'Gare Toulouse Matabiau', 3400),
  },
  {
    category: 'education',
    kind: 'school',
    ...caption('Élémentaire', 'École élémentaire Marie Laurencin', 600),
  },
  {
    category: 'education',
    kind: 'school',
    ...caption('Crèche', 'Crèche', 620),
  },
  {
    category: 'education',
    kind: 'school',
    ...caption('Maternelle', 'École maternelle Marie Laurencin', 670),
  },
  {
    category: 'education',
    kind: 'school',
    ...caption('Collège', 'Collège Jean Rostand', 1500),
  },
  {
    category: 'education',
    kind: 'school',
    ...caption('Lycée', 'Lycée Stéphane Hessel', 1500),
  },
  {
    category: 'health',
    kind: 'health',
    ...caption('Médecin', 'Médecin généraliste', 240),
  },
  {
    category: 'health',
    kind: 'health',
    ...caption('Pharmacie', 'Pharmacie', 520),
  },
  {
    category: 'health',
    kind: 'health',
    ...caption('Urgences', 'Service d’urgences', 3600),
  },
  {
    category: 'shops',
    kind: 'shop',
    ...caption('Boulangerie', 'Boulangerie', 490),
  },
  {
    category: 'shops',
    kind: 'shop',
    ...caption('Alimentation', 'Commerce alimentaire', 500),
  },
  {
    category: 'shops',
    kind: 'shop',
    ...caption('Poste', 'Bureau de poste', 660),
  },
];
const crowded = {
  services: services.map((service) =>
    service.category === 'education'
      ? { ...service, ...caption(service.name, service.longName, 600) }
      : service,
  ),
  cable,
};
const empty = {
  services: services.filter((service) => service.category !== 'health'),
  notes: { health: ['Aucun médecin recensé.', 'Aucune pharmacie recensée.'] },
  cable,
};
const only = { services: [], cable: { ...cable, dashed: false } };
export const ModelWide: Story = { globals: wide, args: { services, cable } };
export const ModelPhone: Story = { globals: phone, args: { services, cable } };
export const FiveWide: Story = { globals: wide, args: crowded };
export const FivePhone: Story = { globals: phone, args: crowded };
export const EmptyWide: Story = { globals: wide, args: empty };
export const EmptyPhone: Story = { globals: phone, args: empty };
export const CableWide: Story = { globals: wide, args: only };
export const CablePhone: Story = { globals: phone, args: only };

function TabbedSheet({
  services,
  cable,
}: {
  services: readonly Service[];
  cable: Cable;
}) {
  return (
    <SheetLayout
      header={<p className="px-4 py-2 text-sm text-muted">Fiche d’exemple</p>}
      tabs={[
        {
          id: 'services',
          label: 'Services',
          edgeToEdge: true,
          panel: (
            <section aria-label="Services à proximité">
              <ServiceStreets services={services} cable={cable} />
            </section>
          ),
        },
      ]}
    />
  );
}
export const StickyWide: Story = {
  globals: wide,
  args: { services, cable },
  render: (args) => <TabbedSheet {...args} />,
};
export const StickyCrowded: Story = {
  globals: wide,
  args: crowded,
  render: (args) => <TabbedSheet {...args} />,
};
