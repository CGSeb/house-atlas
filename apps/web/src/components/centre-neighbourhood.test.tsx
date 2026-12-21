import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ENERGY_LABELS } from '@house-atlas/shared';
import { laPlaine, laPlainePrices } from '../../test/neighbourhood-fixtures';
import { CentreNeighbourhood } from './centre-neighbourhood';

describe('CentreNeighbourhood', () => {
  it('says when the neighbourhood at the centre gives no energy label', () => {
    render(
      <CentreNeighbourhood
        centre={{
          code: '310440103',
          name: 'Centre Ancien',
          commune: 'Balma',
        }}
        summary={{
          status: 'ready',
          data: {
            neighbourhood: {
              ...laPlaine,
              energyLabels: {
                diagnoses: 0,
                counts: ENERGY_LABELS.map((label) => ({ label, count: 0 })),
              },
            },
            prices: laPlainePrices,
          },
        }}
      />,
    );
    expect(
      screen.getByText(
        'Aucun DPE publié dans ce quartier n’indique d’étiquette énergie.',
      ),
    ).toBeDefined();
  });
});
