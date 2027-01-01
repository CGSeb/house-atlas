import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BuildingPanel } from './building-panel';

const building = {
  rnbId: '1K3ZEF251TEQ',
  energyLabel: 'D',
  constructionYear: 2000,
  diagnosisDate: null,
  usage: null,
  addresses: [],
};

function heightShown(height: number | null, levelCount: number | null) {
  render(
    <BuildingPanel
      selection={{
        status: 'ready',
        building: { ...building, height, levelCount },
      }}
      onClose={() => undefined}
    />,
  );
  const term = screen.getByText('Hauteur');
  return {
    value: term.nextElementSibling?.textContent,
    after: term.previousElementSibling?.previousElementSibling?.textContent,
  };
}

describe('BuildingPanel height', () => {
  afterEach(cleanup);

  it.each([
    [12.4, 2, 'environ 12 m'],
    [null, 3, 'environ 9 m, estimée d’après ses 3 niveaux'],
    [null, 1, 'environ 3 m, estimée d’après son niveau'],
    [null, null, 'Hauteur non renseignée'],
  ])(
    'says the height %s with %s levels after the construction',
    (height, levelCount, expected) => {
      expect(heightShown(height, levelCount)).toEqual({
        value: expected,
        after: 'Construction',
      });
    },
  );
});

describe('BuildingPanel building without a diagnosis', () => {
  afterEach(cleanup);

  it('says the building is off-white on the map', () => {
    render(
      <BuildingPanel
        selection={{
          status: 'ready',
          building: {
            ...building,
            energyLabel: null,
            height: null,
            levelCount: null,
          },
        }}
        onClose={() => undefined}
      />,
    );
    expect(
      screen.getByText('Le bâtiment est blanc cassé sur la carte.'),
    ).toBeTruthy();
  });
});
