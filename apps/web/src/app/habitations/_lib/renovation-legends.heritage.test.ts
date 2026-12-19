import { describe, expect, it } from 'vitest';
import { renovationLegends } from './renovation-legends';

type Input = Parameters<typeof renovationLegends>[0];

const NONE: Input = {
  renewablePotential: null,
  heatNetwork: null,
  heritage: null,
};

function heritage(value: Partial<NonNullable<Input['heritage']>>): Input {
  return {
    ...NONE,
    heritage: {
      monumentStatus: null,
      monument: null,
      planHeritage: false,
      ...value,
    },
  };
}

const MONUMENT_NOTE =
  'Les travaux sur un monument historique demandent en général l’accord de l’État, hors entretien courant : contactez la direction régionale des affaires culturelles (DRAC) avant de commencer.';
const SURROUNDINGS_NOTE =
  'Aux abords d’un monument, les travaux peuvent demander une autorisation, avec l’accord de l’architecte des Bâtiments de France : vérifiez en mairie avant de commencer.';
const PLAN_NOTE =
  'Ce périmètre du PLU peut être propre à la commune ou reprendre un site patrimonial remarquable : les règles à respecter se vérifient en mairie.';
const PLAN_SENTENCE = 'Le bâtiment est dans un périmètre patrimonial du PLU.';

describe('heritage legend', () => {
  it('names the monument without a distance', () => {
    const legends = renovationLegends(
      heritage({
        monumentStatus: 'monument',
        monument: { name: 'château de Thégra', distance: 50 },
      }),
    );
    expect(legends.heritage).toEqual({
      name: 'Patrimoine',
      value: 'Monument historique',
      explanation: `Château de Thégra. ${MONUMENT_NOTE}`,
    });
    expect(legends.panel).toBe('solid');
  });

  it('gives the name and the distance in the surroundings', () => {
    const { heritage: legend } = renovationLegends(
      heritage({
        monumentStatus: 'surroundings',
        monument: { name: 'château de Thégra', distance: 90 },
      }),
    );
    expect(legend.value).toBe('Aux abords d’un monument');
    expect(legend.explanation).toBe(
      `Château de Thégra, à 90 m. ${SURROUNDINGS_NOTE}`,
    );
  });

  it('says « à moins de 10 m » under 10 m', () => {
    const { heritage: legend } = renovationLegends(
      heritage({
        monumentStatus: 'surroundings',
        monument: { name: 'château de Thégra', distance: 4 },
      }),
    );
    expect(legend.explanation).toBe(
      `Château de Thégra, à moins de 10 m. ${SURROUNDINGS_NOTE}`,
    );
  });

  it('drops the distance when it is unknown', () => {
    const { heritage: legend } = renovationLegends(
      heritage({
        monumentStatus: 'surroundings',
        monument: { name: 'château de Thégra', distance: null },
      }),
    );
    expect(legend.explanation).toBe(`Château de Thégra. ${SURROUNDINGS_NOTE}`);
  });

  it('says nothing of the name when it is unknown', () => {
    const { heritage: legend } = renovationLegends(
      heritage({ monumentStatus: 'surroundings' }),
    );
    expect(legend.explanation).toBe(SURROUNDINGS_NOTE);
  });

  it('spots the building by the PLU alone', () => {
    const legends = renovationLegends(heritage({ planHeritage: true }));
    expect(legends.heritage).toEqual({
      name: 'Patrimoine',
      value: 'Repéré par le PLU',
      explanation: `${PLAN_SENTENCE} ${PLAN_NOTE}`,
    });
    expect(legends.panel).toBe('solid');
  });

  it('keeps the monument value and gives both explanations, monument first', () => {
    const { heritage: legend } = renovationLegends(
      heritage({
        monumentStatus: 'monument',
        monument: { name: 'château de Thégra', distance: null },
        planHeritage: true,
      }),
    );
    expect(legend.value).toBe('Monument historique');
    expect(legend.explanation).toBe(
      `Château de Thégra. ${MONUMENT_NOTE} ${PLAN_SENTENCE} ${PLAN_NOTE}`,
    );
  });

  it.each([null, heritage({}).heritage])(
    'says no protection was spotted with a dashed panel (%o)',
    (value) => {
      const legends = renovationLegends({ ...NONE, heritage: value });
      expect(legends.heritage).toEqual({
        name: 'Patrimoine',
        value: 'Aucune protection repérée',
        explanation:
          'Cette source n’identifie ni les sites patrimoniaux remarquables ni les sites classés ou inscrits : vérifiez en mairie avant des travaux extérieurs.',
      });
      expect(legends.panel).toBe('dashed');
    },
  );
});
