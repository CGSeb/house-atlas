import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  activitiesSouth,
  laPlaine,
  pechbusque,
} from '../../test/neighbourhood-fixtures';
import { NeighbourhoodHeatIsland } from './neighbourhood-heat-island';

const LEDE =
  'En ville, l’air est plus chaud qu’aux alentours : les bâtiments et les sols gardent la chaleur, et la végétation manque pour rafraîchir.';
const WHAT =
  'C’est l’écart de température de l’air avec une zone où l’effet de la ville est négligeable, au plus fort d’une année type de 2010-2020. C’est un calcul, pas une mesure sur place.';
const NEIGHBOURS =
  'Le chiffre vaut pour un grand quartier de l’Insee : des quartiers voisins peuvent avoir le même.';
const WHOLE_COMMUNE = 'Le chiffre vaut pour toute la commune.';
const SCALE =
  'Les 1 955 grands quartiers étudiés en France vont de +4,5 à +10,1 °C. House Atlas dit l’écart moins marqué sous 6,5 °C et plus marqué à partir de 7,5 °C.';
const SOURCE =
  'Source : BDNB (CSTB), projet de recherche Sat4BDNB (2022-2024).';

const block = () => screen.getByRole('region', { name: 'Îlot de chaleur' });

const paragraphs = () =>
  [...block().querySelectorAll('p')].map(({ textContent }) =>
    textContent.replace(/\s+/g, ' '),
  );

describe('NeighbourhoodHeatIsland', () => {
  afterEach(cleanup);

  it.each([
    {
      level: 'low' as const,
      intensity: 5.8,
      value: '+5,8',
      context: 'Moins marqué que dans la plupart des quartiers étudiés',
    },
    {
      level: 'medium' as const,
      intensity: 7,
      value: '+7,0',
      context: 'Dans la moyenne des quartiers étudiés',
    },
    {
      level: 'high' as const,
      intensity: 8.4,
      value: '+8,4',
      context: 'Plus marqué que dans la plupart des quartiers étudiés',
    },
  ])(
    'shows a $level heat island with its value, its level, what it means and its source',
    ({ level, intensity, value, context }) => {
      render(
        <NeighbourhoodHeatIsland
          neighbourhood={{ ...laPlaine, heatIsland: { intensity, level } }}
        />,
      );

      expect(block().id).toBe('ilot-de-chaleur');
      expect(paragraphs()).toEqual([
        LEDE,
        'Écart maximal estimé',
        `${value}°C`,
        context,
        WHAT,
        NEIGHBOURS,
        SCALE,
        SOURCE,
      ]);
    },
  );

  it('says that a studied commune that is not split counts as a whole', () => {
    render(
      <NeighbourhoodHeatIsland
        neighbourhood={{
          ...pechbusque,
          heatIsland: { intensity: 6.5, level: 'medium' },
        }}
      />,
    );

    expect(within(block()).getByText(WHOLE_COMMUNE)).toBeDefined();
    expect(within(block()).queryByText(NEIGHBOURS)).toBeNull();
    expect(within(block()).getByText('+6,5')).toBeDefined();
  });

  it.each([laPlaine, activitiesSouth])(
    'says that $name was not studied, with no tile and no explanation',
    (neighbourhood) => {
      render(<NeighbourhoodHeatIsland neighbourhood={neighbourhood} />);

      expect(paragraphs()).toEqual([
        LEDE,
        'Ce quartier n’a pas été étudié : l’estimation ne couvre qu’une partie des villes de France. Cela ne veut pas dire qu’il n’y fait pas plus chaud.',
        SOURCE,
      ]);
    },
  );

  it('says that a commune that is not split was not studied', () => {
    render(<NeighbourhoodHeatIsland neighbourhood={pechbusque} />);

    expect(paragraphs()).toEqual([
      LEDE,
      'Cette commune n’a pas été étudiée : l’estimation ne couvre qu’une partie des villes de France. Cela ne veut pas dire qu’il n’y fait pas plus chaud.',
      SOURCE,
    ]);
  });

  it('gives no warning colour to any level', () => {
    render(
      <NeighbourhoodHeatIsland
        neighbourhood={{
          ...laPlaine,
          heatIsland: { intensity: 9.1, level: 'high' },
        }}
      />,
    );

    expect(
      block().querySelector('[class*="danger"], [class*="warning"], svg'),
    ).toBeNull();
  });
});
