import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { laPlaine } from '../../test/neighbourhood-fixtures';
import { NeighbourhoodEnergy } from './neighbourhood-energy';

const block = () =>
  screen.getByRole('region', { name: 'Énergie des logements' });

describe('NeighbourhoodEnergy', () => {
  afterEach(cleanup);

  it('shows the energy labels and the construction periods, each with its number of diagnoses', () => {
    render(<NeighbourhoodEnergy neighbourhood={laPlaine} />);

    expect(within(block()).getByRole('figure').textContent).toContain(
      'Étiquettes énergie sur 756 DPE',
    );
    const periods = within(block()).getByRole('table', {
      name: /Période de construction/,
    });
    expect(periods.textContent).toContain('(sur 481 DPE indiquant l’année)');
    expect(
      within(periods)
        .getAllByRole('rowheader')
        .map(({ textContent }) => textContent),
    ).toEqual([
      'Avant 1949',
      '1949 à 1974',
      '1975 à 2000',
      '2001 à 2012',
      '2013 et après',
    ]);
    expect(block().textContent).toContain('Sources : DPE de l’ADEME');
  });

  it('keeps the periods of diagnoses that have no energy label', () => {
    render(
      <NeighbourhoodEnergy
        neighbourhood={{
          ...laPlaine,
          energyLabels: { diagnoses: 0, counts: [] },
        }}
      />,
    );

    expect(
      screen.getByText(
        'Aucun DPE de ce quartier n’indique d’étiquette énergie.',
      ),
    ).toBeDefined();
    expect(
      screen.getByRole('table', { name: /Période de construction/ }),
    ).toBeDefined();
  });

  it('says clearly that a neighbourhood has no diagnosis', () => {
    render(
      <NeighbourhoodEnergy
        neighbourhood={{
          ...laPlaine,
          energyLabels: { diagnoses: 0, counts: [] },
          constructionPeriods: { diagnoses: 0, counts: [] },
        }}
      />,
    );

    expect(screen.getByText(/Aucun DPE publié dans ce quartier/)).toBeDefined();
    expect(screen.queryByRole('table')).toBeNull();
  });
});
