import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  laPlainePrices,
  pechbusquePrices,
} from '../../test/neighbourhood-fixtures';
import { NeighbourhoodPrices } from './neighbourhood-prices';

const block = () => screen.getByRole('region', { name: 'Prix de vente' });

describe('NeighbourhoodPrices', () => {
  afterEach(cleanup);

  it('explains the median, draws the years and names its source', () => {
    render(
      <NeighbourhoodPrices state={{ status: 'ready', data: laPlainePrices }} />,
    );

    const text = block().textContent;
    expect(text).toContain(
      'Prix médian : la moitié des ventes s’est faite au-dessus, l’autre en dessous.',
    );
    expect(text).toContain('Une année sans point compte moins de 5 ventes.');
    expect(text).toContain(
      'Source : DVF (Demandes de valeurs foncières), DGFiP, ventes de 2021 à 2025.',
    );
    expect(within(block()).getAllByRole('button')).toHaveLength(5);
  });

  it('folds the detail by year, oldest first, a hidden year included, under the chart', () => {
    render(
      <NeighbourhoodPrices state={{ status: 'ready', data: laPlainePrices }} />,
    );

    const details = within(block())
      .getByText('Voir le détail par année')
      .closest('details');
    expect(details?.open).toBe(false);
    expect(
      within(block()).getByText('Voir le détail par année').className,
    ).toContain('font-semibold text-foreground');
    const table = screen.getByRole('table', {
      name: 'Prix des maisons par année',
      hidden: true,
    });
    expect(
      within(table)
        .getAllByRole('row', { hidden: true })
        .map((row) => row.textContent.replace(/\s/g, ' ')),
    ).toEqual([
      'AnnéePrix médian au m²Ventes',
      '20213 750 €/m²10',
      '20224 520 €/m²9',
      '2023Données insuffisantes',
      '2024Données insuffisantes',
      '20253 930 €/m²10',
    ]);
    expect(details?.textContent.replace(/\s/g, ' ')).toContain(
      '4 070 €/m², sur 41 ventes',
    );
  });

  it('says that a type has too few sales over the period, without a table', () => {
    render(
      <NeighbourhoodPrices
        state={{ status: 'ready', data: pechbusquePrices }}
      />,
    );

    expect(block().textContent).toContain(
      'Données insuffisantes : moins de 5 ventes sur la période.',
    );
    expect(
      screen.queryByRole('table', {
        name: 'Prix des appartements par année',
        hidden: true,
      }),
    ).toBeNull();
  });

  it('says when the prices cannot be read', () => {
    render(<NeighbourhoodPrices state={{ status: 'error' }} />);

    expect(block().textContent).toContain(
      'Les prix de ce quartier sont indisponibles pour le moment.',
    );
  });

  it('says that the prices are on the way', () => {
    render(<NeighbourhoodPrices state={{ status: 'loading' }} />);

    expect(block().textContent).toContain('Chargement des prix…');
  });

  it('names its source without a period when there is no sale', () => {
    render(
      <NeighbourhoodPrices
        state={{
          status: 'ready',
          data: { code: '310440102', period: null, propertyTypes: [] },
        }}
      />,
    );

    expect(block().textContent).toContain(
      'Source : DVF (Demandes de valeurs foncières), DGFiP.',
    );
  });
});
