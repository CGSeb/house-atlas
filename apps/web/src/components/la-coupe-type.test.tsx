import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AddressSuggestion } from '@house-atlas/shared';
import { NO_FILTER } from '@/lib/map-filters';
import { AddressSearch } from './address-search';
import { Button } from './button';
import { EnergyLabelBadge } from './energy-label-badge';
import { HomeScene } from './home-scene';
import { KeyFigure } from './key-figure';
import { MapFilters } from './map-filters';
import { PanelHeader } from './map-panel';
import { Section } from './section';
import { AddressHeader } from './address-header';
import { SheetTabs } from './sheet-tabs';
import { SiteHeader } from './site-header';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: vi.fn<(href: string) => void>() }),
}));

const SOURCE_ROOT = join(import.meta.dirname, '..');

function sourceFiles(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) && !/\.(test|stories)\.tsx?$/.test(path)
      ? [path]
      : [];
  });
}

const FORBIDDEN_WEIGHT =
  /\bfont-(thin|extralight|light|medium|bold|black)\b|font-\[|\b(500|700) \$\{/;

const onSelect = () => vi.fn<(suggestion: AddressSuggestion) => void>();

describe('the La coupe type and buttons', () => {
  afterEach(cleanup);

  it('leaves no weight other than 400, 600 and 800 in the front', () => {
    const offenders = sourceFiles(SOURCE_ROOT)
      .filter((path) => FORBIDDEN_WEIGHT.test(readFileSync(path, 'utf8')))
      .map((path) => relative(SOURCE_ROOT, path));

    expect(offenders).toEqual([]);
  });

  it('writes the brand, the page and section titles and the big values at 800, the key figures tabular', () => {
    render(
      <>
        <SiteHeader />
        <HomeScene search={null} />
        <AddressHeader
          address="14 Rue Floréal"
          onSelectAddress={() => undefined}
          summary={[]}
          position={{ latitude: 43.61, longitude: 1.49 }}
        />
        <Section title="Énergie">contenu</Section>
        <PanelHeader title="Balma" onClose={vi.fn<() => void>()} />
        <KeyFigure label="Prix médian" value="3 120" unit="€/m²" />
        <EnergyLabelBadge label="C" />
      </>,
    );

    expect(
      screen.getByRole('link', { name: 'House Atlas' }).className,
    ).toContain('font-extrabold');
    for (const heading of screen.getAllByRole('heading')) {
      expect(heading.className).toContain('font-extrabold');
    }
    const figure = screen.getByText('3 120');
    expect(figure.className).toContain('font-extrabold');
    expect(figure.className).toContain('tabular-nums');
    expect(screen.getByText('€/m²').className).toContain('font-normal');
    expect(screen.getByText('C').className).toContain('font-extrabold');
  });

  it('writes the buttons, the action links and the chosen tab at 600', () => {
    render(
      <>
        <SiteHeader onSelectAddress={onSelect()} />
        <SheetTabs
          entries={[
            { id: 'maison', label: 'La maison' },
            { id: 'energie', label: 'Énergie' },
          ]}
          selected="maison"
          onChoose={() => undefined}
        />
      </>,
    );

    expect(
      screen.getByRole('button', { name: 'Rechercher une adresse' }).className,
    ).toContain('font-semibold');
    expect(screen.getByRole('link', { name: 'Carte' }).className).toContain(
      'font-semibold',
    );
    const chosen = screen.getByRole('tab', { name: 'La maison' });
    expect(chosen.getAttribute('aria-selected')).toBe('true');
    expect(chosen.className).toContain('aria-selected:font-semibold');
  });

  it('writes both buttons of the map filters at 600', () => {
    render(
      <MapFilters
        filters={{ ...NO_FILTER, periods: ['inconnue'] }}
        onChange={vi.fn<() => void>()}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Filtres' }));

    for (const name of ['Filtres', 'Tout afficher']) {
      expect(screen.getByRole('button', { name }).className).toContain(
        'font-semibold',
      );
    }
  });

  it.each([
    [
      'primary',
      'border-foreground bg-foreground text-surface-raised',
      'Ouvrir la fiche',
    ],
    [
      'secondary',
      'border-foreground bg-surface-raised text-foreground',
      'Voir sur la carte',
    ],
    ['quiet', 'border-transparent bg-transparent text-foreground', 'Fermer'],
  ] as const)(
    'draws the %s button as a rounded rectangle with its colors and a visible keyboard focus',
    (variant, colors, name) => {
      render(<Button variant={variant}>{name}</Button>);

      const classes = screen.getByRole('button', { name }).className;
      expect(classes).toContain('rounded-md border-2');
      expect(classes).not.toContain('rounded-full');
      expect(classes).toContain(colors);
      expect(classes).toContain(
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
      );
    },
  );

  it('gives the quiet buttons, the magnifier included, neither fill nor outline on hover', () => {
    render(
      <>
        <Button variant="quiet">Fermer</Button>
        <SiteHeader onSelectAddress={onSelect()} />
      </>,
    );

    for (const name of ['Fermer', 'Rechercher une adresse']) {
      const classes = screen.getByRole('button', { name }).className;
      expect(classes).toContain('border-transparent bg-transparent');
      expect(classes).not.toMatch(/hover:bg-|hover:border-/);
    }
  });

  it.each(['regular', 'large'] as const)(
    'draws the %s search field as a white rounded rectangle with a 2 px text-colored outline',
    (size) => {
      render(<AddressSearch onSelect={onSelect()} size={size} />);

      const classes = screen.getByRole('searchbox', {
        name: 'Rechercher une adresse',
      }).className;
      expect(classes).toContain(
        'rounded-md border-2 border-foreground bg-surface-raised',
      );
      expect(classes).not.toContain('rounded-full');
    },
  );
});
