import { describe, expect, it } from 'vitest';
import { renovationLegends } from './renovation-legends';

type Input = Parameters<typeof renovationLegends>[0];

const NONE: Input = {
  renewablePotential: null,
  heatNetwork: null,
  heritage: null,
};

function potential(
  overrides: Partial<{
    solar: 'favourable' | 'unfavourable' | null;
    probe: 'favourable' | 'unfavourable' | null;
    probeMinor: 'eligible' | 'expertOpinion' | 'ineligible' | null;
    aquifer: 'favourable' | 'unfavourable' | 'unknown' | null;
    aquiferMinor: 'eligible' | 'expertOpinion' | 'ineligible' | null;
    potential: 'low' | 'high' | null;
    wellSpace: boolean | null;
  }> = {},
): Input {
  return {
    ...NONE,
    renewablePotential: {
      solarThermal: { verdict: overrides.solar ?? null },
      probeGeothermal: {
        verdict: overrides.probe ?? null,
        minorGeothermal: overrides.probeMinor ?? null,
      },
      aquiferGeothermal: {
        verdict: overrides.aquifer ?? null,
        minorGeothermal: overrides.aquiferMinor ?? null,
        potential: overrides.potential ?? null,
        wellSpace: overrides.wellSpace ?? null,
      },
    },
  };
}

describe('solar thermal legend', () => {
  it('gives the verdict and the same sentence for each verdict', () => {
    const favourable = renovationLegends(potential({ solar: 'favourable' }));
    const unfavourable = renovationLegends(
      potential({ solar: 'unfavourable' }),
    );
    expect(favourable.solarThermal).toEqual({
      name: 'Solaire thermique',
      value: 'Favorable',
      explanation: 'Des capteurs sur le toit peuvent chauffer l’eau.',
    });
    expect(unfavourable.solarThermal.value).toBe('Peu favorable');
  });

  it('says « Non renseigné » with the same sentence when the verdict is absent', () => {
    expect(renovationLegends(potential()).solarThermal).toEqual({
      name: 'Solaire thermique',
      value: 'Non renseigné',
      explanation: 'Des capteurs sur le toit peuvent chauffer l’eau.',
    });
  });
});

describe('probe geothermal legend', () => {
  it.each([
    ['eligible', 'Il faut une déclaration simple.'],
    [
      'expertOpinion',
      'Il faut une déclaration, avec l’avis d’un expert agréé.',
    ],
    [
      'ineligible',
      'Le projet sort du régime simplifié : il faut une autorisation.',
    ],
  ] as const)('adds the regime %s after the sentence', (minor, regime) => {
    const { probeGeothermal } = renovationLegends(
      potential({ probe: 'favourable', probeMinor: minor }),
    );
    expect(probeGeothermal.value).toBe('Favorable');
    expect(probeGeothermal.explanation).toBe(
      `Un liquide descend dans le sol et en remonte la chaleur. ${regime}`,
    );
  });

  it('says nothing of the regime when it is not known', () => {
    const { probeGeothermal } = renovationLegends(potential());
    expect(probeGeothermal.value).toBe('Non renseigné');
    expect(probeGeothermal.explanation).toBe(
      'Un liquide descend dans le sol et en remonte la chaleur.',
    );
  });
});

describe('aquifer geothermal legend', () => {
  it('names the weak aquifer then the regime', () => {
    const { aquiferGeothermal } = renovationLegends(
      potential({
        aquifer: 'unfavourable',
        potential: 'low',
        aquiferMinor: 'eligible',
      }),
    );
    expect(aquiferGeothermal.value).toBe('Peu favorable');
    expect(aquiferGeothermal.explanation).toBe(
      'Un puits prend l’eau de la nappe, un autre la rend. La nappe a un potentiel faible. Il faut une déclaration simple.',
    );
  });

  it('names the missing room for two wells', () => {
    const { aquiferGeothermal } = renovationLegends(
      potential({
        aquifer: 'unfavourable',
        potential: 'high',
        wellSpace: false,
      }),
    );
    expect(aquiferGeothermal.explanation).toBe(
      'Un puits prend l’eau de la nappe, un autre la rend. Il n’y a pas la place pour deux puits sur la parcelle.',
    );
  });

  it.each([
    ['favourable', 'Favorable'],
    ['unknown', 'Potentiel non connu'],
    [null, 'Non renseigné'],
  ] as const)('shows the verdict %s', (verdict, value) => {
    const { aquiferGeothermal } = renovationLegends(
      potential({ aquifer: verdict }),
    );
    expect(aquiferGeothermal.value).toBe(value);
    expect(aquiferGeothermal.explanation).toBe(
      'Un puits prend l’eau de la nappe, un autre la rend.',
    );
  });
});

describe('without renewable indication', () => {
  it('gives the three legends the same value and sentence', () => {
    const legends = renovationLegends(NONE);
    for (const legend of [
      legends.solarThermal,
      legends.probeGeothermal,
      legends.aquiferGeothermal,
    ]) {
      expect(legend.value).toBe('Aucune indication');
      expect(legend.explanation).toBe(
        'Aucune indication sur les énergies renouvelables pour ce bâtiment.',
      );
    }
    expect(legends.solarThermal.name).toBe('Solaire thermique');
  });
});
