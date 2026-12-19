import { cleanup, render, screen, within } from '@testing-library/react';
import { TriangleAlert } from 'lucide-react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VisibleCommune } from '@/lib/commune-map';
import { Alert } from './alert';
import { Button } from './button';
import { CentreNeighbourhood } from './centre-neighbourhood';
import { DistributionChart } from './distribution-chart';
import { DwellingLink } from './dwelling-link';
import { FactCard } from './fact-card';
import { HomeHero } from './home-hero';
import { PageNotFound } from './page-not-found';
import { SheetHeader } from './sheet-header';
import { SheetOverview } from './sheet-overview';
import { SheetUnavailable } from './sheet-page';
import { VisibleCommunes } from './visible-communes';

const LINK = 'text-foreground underline';

const iconClass = (container: HTMLElement): string =>
  container.querySelector('svg')?.getAttribute('class') ?? '';

describe('the La coupe colors', () => {
  afterEach(cleanup);

  it('fills the primary button with the text color and writes it in white', () => {
    render(<Button variant="primary">Appliquer</Button>);

    expect(
      screen.getByRole('button', { name: 'Appliquer' }).className,
    ).toContain('border-foreground bg-foreground text-surface-raised');
  });

  it('writes the links in the text color, underlined', () => {
    render(
      <>
        <PageNotFound />
        <SheetUnavailable subject="la fiche" />
        <SheetHeader
          title="14 Rue Floréal"
          summary=""
          crumbs={{
            commune: { name: 'Balma', code: '31044' },
            neighbourhood: { name: 'La Plaine', code: '310440102' },
          }}
          position={{ latitude: 43.61, longitude: 1.49 }}
        />
      </>,
    );

    for (const name of [
      "Revenir à l'accueil",
      'Ouvrir la carte',
      'Revenir à la carte',
      'Balma',
      'La Plaine',
    ]) {
      expect(screen.getByRole('link', { name }).className).toBe(LINK);
    }
  });

  it('draws the way from the map to a sheet as a primary button', () => {
    render(<DwellingLink addressId="31044_1490_00014" />);

    expect(
      screen.getByRole('link', { name: 'Ouvrir la fiche' }).className,
    ).toContain('border-foreground bg-foreground text-surface-raised');
  });

  it('writes the chosen commune in the accent color on the sunken surface', () => {
    render(
      <VisibleCommunes
        communes={[
          { code: '31044', name: 'Balma' },
          { code: '31411', name: 'Pechbusque' },
        ]}
        selectedCode="31044"
        onSelect={vi.fn<(commune: VisibleCommune) => void>()}
      />,
    );

    const balma = screen.getByRole('button', { name: 'Balma' });
    expect(balma.getAttribute('aria-current')).toBe('true');
    expect(balma.className).toContain(
      'aria-[current=true]:bg-surface-sunken aria-[current=true]:text-accent',
    );
  });

  it('draws a bar with no color of its own in the text color', () => {
    render(
      <DistributionChart
        title="Logements par surface"
        unit="logements"
        total={3}
        rows={[
          { label: 'Moins de 30 m²', count: 1 },
          { label: 'Étiquette D', count: 2, color: '#f1e283' },
        ]}
        emptyMessage="Aucun logement."
      />,
    );

    const [plain, colored] = [...document.querySelectorAll('td div')];
    expect(plain?.className).toContain('bg-foreground');
    expect(colored?.className).not.toContain('bg-foreground');
  });

  it('writes the home pill and the topic icons in the text color', () => {
    render(
      <>
        <HomeHero search={null} />
        <SheetOverview />
      </>,
    );

    expect(screen.getByText(/^Pilote :/).className).toContain(
      'bg-surface-sunken',
    );
    expect(screen.getByText(/^Pilote :/).className).toContain(
      'text-foreground',
    );
    for (const topic of screen.getAllByRole('article')) {
      expect(topic.querySelector('span')?.className).toContain(
        'text-foreground',
      );
    }
  });

  it('writes the neighbourhood hint of the map centre in the text color', () => {
    render(
      <CentreNeighbourhood
        centre={null}
        summary={{ status: 'loading' }}
        onBrowseBuildings={vi.fn<() => void>()}
      />,
    );

    expect(
      screen.getByText(/^Cliquez un bâtiment/).parentElement?.className,
    ).toContain('bg-surface-sunken px-3.5 py-3 text-foreground');
    expect(
      screen.getByRole('link', {
        name: 'Parcourir les bâtiments visibles au clavier',
      }).className,
    ).toContain('border-accent px-3 py-2 font-semibold text-foreground');
  });

  it('gives the neutral card a text-colored icon and the warning card a red triangle on its warning colors', () => {
    render(
      <>
        <FactCard icon={TriangleAlert} label="Neutre" value="1" />
        <FactCard
          icon={TriangleAlert}
          label="Argiles"
          value="Forte"
          tone="warning"
        />
      </>,
    );

    const neutral = screen.getByText('Neutre').parentElement;
    const warning = screen.getByText('Argiles').parentElement;
    expect(neutral?.querySelector('span')?.className).toContain(
      'text-foreground',
    );
    expect(warning?.className).toContain('bg-warning-surface text-warning');
    expect(warning?.querySelector('span')?.className).toContain('text-accent');
    expect(
      within(warning ?? document.body).getByText('Argiles').className,
    ).toContain('text-warning');
  });

  it('draws the alert triangle in the accent color, the alert keeping its warning colors', () => {
    render(
      <Alert icon={TriangleAlert} announce>
        Le service est momentanément indisponible.
      </Alert>,
    );

    const alert = screen.getByRole('alert');
    expect(alert.className).toContain('bg-warning-surface');
    expect(alert.className).toContain('text-warning');
    expect(iconClass(alert)).toContain('text-accent');
  });
});
