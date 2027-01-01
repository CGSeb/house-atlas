import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ENERGY_LABELS } from '@house-atlas/shared';
import { laPlaine } from '../../test/neighbourhood-fixtures';
import { NeighbourhoodEnergy } from './neighbourhood-energy';

const block = () =>
  screen.getByRole('region', { name: 'Énergie des logements' });

describe('NeighbourhoodEnergy', () => {
  afterEach(cleanup);

  const noLabels = {
    diagnoses: 0,
    counts: ENERGY_LABELS.map((label) => ({ label, count: 0 })),
  };

  it('shows the energy labels, without any construction period', () => {
    render(<NeighbourhoodEnergy neighbourhood={laPlaine} />);

    expect(within(block()).getByRole('figure').textContent).toContain(
      'Étiquettes énergie sur 756 DPE',
    );
    expect(within(block()).queryByText(/Période de construction/)).toBeNull();
    expect(block().textContent).toContain('Sources : DPE de l’ADEME');
  });

  it('says the one message when no diagnosis gives an energy label', () => {
    render(
      <NeighbourhoodEnergy
        neighbourhood={{ ...laPlaine, energyLabels: noLabels }}
      />,
    );

    expect(
      screen.getByText(
        'Aucun DPE publié dans ce quartier n’indique d’étiquette énergie.',
      ),
    ).toBeDefined();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('says the same message when diagnoses have no label to show', () => {
    render(
      <NeighbourhoodEnergy
        neighbourhood={{
          ...laPlaine,
          energyLabels: {
            diagnoses: 12,
            counts: ENERGY_LABELS.map((label) => ({ label, count: 0 })),
          },
        }}
      />,
    );

    expect(
      screen.getByText(
        'Aucun DPE publié dans ce quartier n’indique d’étiquette énergie.',
      ),
    ).toBeDefined();
    expect(screen.queryByRole('table')).toBeNull();
  });
});
