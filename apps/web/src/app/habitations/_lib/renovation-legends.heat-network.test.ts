import { describe, expect, it } from 'vitest';
import { renovationLegends } from './renovation-legends';

type Input = Parameters<typeof renovationLegends>[0];

const NONE: Input = {
  renewablePotential: null,
  heatNetwork: null,
  heritage: null,
};

const ESTIMATE =
  'Estimation à partir des réseaux et des projets connus : un bâtiment déjà raccordé peut ne pas être repéré ici.';
const OBLIGATION =
  'Dans ce périmètre, se raccorder peut être obligatoire au remplacement d’un chauffage collectif : vérifiez en mairie avant de commencer.';
const PRIORITY =
  'Le bâtiment est dans la zone de développement prioritaire du réseau.';

function network(
  heatNetwork: Partial<NonNullable<Input['heatNetwork']>>,
): Input {
  return {
    ...NONE,
    heatNetwork: {
      distance: null,
      planned: null,
      priorityArea: false,
      ...heatNetwork,
    },
  };
}

describe('heat network legend', () => {
  it('says the building is connected, without the obligation', () => {
    const legends = renovationLegends(
      network({ distance: 'connected', planned: false, priorityArea: true }),
    );
    expect(legends.heatNetwork).toEqual({
      name: 'Réseau de chaleur',
      value: 'Déjà raccordé',
      explanation: `Le bâtiment est raccordé à un réseau de chaleur. ${PRIORITY}`,
    });
    expect(legends.pipe).toBe('solid');
  });

  it('says only the connection outside a priority area', () => {
    const { heatNetwork } = renovationLegends(
      network({ distance: 'connected' }),
    );
    expect(heatNetwork.explanation).toBe(
      'Le bâtiment est raccordé à un réseau de chaleur.',
    );
  });

  it.each([
    ['under100m', 'À moins de 100 m'],
    ['from100To200m', 'De 100 à 200 m'],
    ['from200To400m', 'De 200 à 400 m'],
    ['over400m', 'À plus de 400 m'],
    [null, 'Distance non connue'],
  ] as const)('shows the distance %s', (distance, value) => {
    expect(renovationLegends(network({ distance })).heatNetwork.value).toBe(
      value,
    );
  });

  it('states an existing network with a solid pipe', () => {
    const legends = renovationLegends(
      network({ distance: 'under100m', planned: false }),
    );
    expect(legends.heatNetwork.explanation).toBe(
      `Réseau existant. ${ESTIMATE}`,
    );
    expect(legends.pipe).toBe('solid');
  });

  it('states a planned network with a dashed pipe', () => {
    const legends = renovationLegends(
      network({ distance: 'over400m', planned: true }),
    );
    expect(legends.heatNetwork.explanation).toBe(
      `Réseau en construction ou en projet. ${ESTIMATE}`,
    );
    expect(legends.pipe).toBe('dashed');
  });

  it('states nothing of the network when its state is unknown', () => {
    const legends = renovationLegends(network({ distance: 'under100m' }));
    expect(legends.heatNetwork.explanation).toBe(ESTIMATE);
    expect(legends.pipe).toBe('dashed');
  });

  it('adds the priority area and the obligation before the estimate', () => {
    const legends = renovationLegends(
      network({
        distance: 'from100To200m',
        planned: false,
        priorityArea: true,
      }),
    );
    expect(legends.heatNetwork.explanation).toBe(
      `Réseau existant. ${PRIORITY} ${OBLIGATION} ${ESTIMATE}`,
    );
  });

  it('follows the unknown distance for a priority area with no network', () => {
    const { heatNetwork } = renovationLegends(network({ priorityArea: true }));
    expect(heatNetwork.value).toBe('Distance non connue');
    expect(heatNetwork.explanation).toBe(
      `${PRIORITY} ${OBLIGATION} ${ESTIMATE}`,
    );
  });

  it('says no network was spotted nearby, never that none exists', () => {
    const legends = renovationLegends(NONE);
    expect(legends.heatNetwork.value).toBe('Aucun repéré près d’ici');
    expect(legends.heatNetwork.explanation).toBe(
      `Les maisons sont rarement étudiées. ${ESTIMATE}`,
    );
    expect(legends.pipe).toBe('dashed');
  });
});
