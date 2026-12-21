import { describe, expect, it } from 'vitest';
import {
  communePlace,
  listedRiskExplanation,
  riskShapeOf,
} from './risk-labels';

const ADDRESS = {
  id: '31044_0329_00018',
  label: '18 Rue Floréal, 31130 Balma',
  rnbId: null,
  longitude: 1.49534,
  latitude: 43.61425,
};

describe('communePlace', () => {
  it('names the neighbourhood of the address first', () => {
    expect(communePlace(ADDRESS, 'Le Château')).toBe('à Le Château');
  });

  it('falls back to the commune of the address label', () => {
    expect(communePlace(ADDRESS, null)).toBe('à Balma');
    expect(communePlace(ADDRESS, '  ')).toBe('à Balma');
  });

  it('says "dans la commune" when no name is known', () => {
    expect(communePlace({ ...ADDRESS, label: '18 Rue Floréal' }, null)).toBe(
      'dans la commune',
    );
  });
});

describe('listedRiskExplanation', () => {
  it('capitalises the first subtype only and ends the sentence', () => {
    expect(
      listedRiskExplanation({
        code: '11',
        label: 'Inondation',
        subtypes: [
          "par une crue à débordement lent de cours d'eau",
          'Par remontées de nappes naturelles',
        ],
      }),
    ).toBe(
      'Par une crue à débordement lent de cours d’eau, par remontées de nappes naturelles. Risque recensé pour la commune. Cette source ne dit pas s’il concerne l’adresse.',
    );
  });

  it('keeps only the commune sentence without subtype', () => {
    expect(
      listedRiskExplanation({
        code: '12',
        label: 'Mouvement de terrain',
        subtypes: [],
      }),
    ).toBe(
      'Risque recensé pour la commune. Cette source ne dit pas s’il concerne l’adresse.',
    );
  });
});

describe('riskShapeOf', () => {
  it('draws the water and the dam by code, and a panel otherwise', () => {
    expect(riskShapeOf('11')).toBe('water');
    expect(riskShapeOf('23')).toBe('dam');
    expect(riskShapeOf('32')).toBe('sign');
    expect(riskShapeOf('99')).toBe('sign');
  });
});
