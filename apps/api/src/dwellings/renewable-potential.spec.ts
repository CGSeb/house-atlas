import {
  type RenewableRecord,
  renewablePotential,
} from './renewable-potential.js';

const record: RenewableRecord = {
  solarThermalFavourable: null,
  probeGeothermalFavourable: null,
  probeMinorGeothermal: null,
  aquiferGeothermalFavourable: null,
  aquiferMinorGeothermal: null,
  aquiferGeothermalPotential: null,
  aquiferWellSpace: null,
};

describe('renewablePotential', () => {
  it('is null when no favourability is known, whatever the other fields', () => {
    expect(
      renewablePotential({
        ...record,
        probeMinorGeothermal: 'eligible',
        aquiferGeothermalPotential: 'high',
        aquiferWellSpace: true,
      }),
    ).toBeNull();
  });

  it('reads each verdict of the solar thermal and the probes', () => {
    const potential = renewablePotential({
      ...record,
      solarThermalFavourable: true,
      probeGeothermalFavourable: false,
    });

    expect(potential?.solarThermal.verdict).toBe('favourable');
    expect(potential?.probeGeothermal.verdict).toBe('unfavourable');
    expect(potential?.aquiferGeothermal.verdict).toBeNull();
  });

  it.each([
    [true, 'unstudied', 'favourable'],
    [false, 'unstudied', 'unknown'],
    [false, 'unknown', 'unknown'],
    [false, 'random', 'unknown'],
    [false, 'high', 'unfavourable'],
    [false, null, 'unfavourable'],
    [null, 'unstudied', null],
  ] as const)(
    'gives an aquifer favourable %s with a %s potential the verdict %s',
    (favourable, potential, expected) => {
      expect(
        renewablePotential({
          ...record,
          solarThermalFavourable: true,
          aquiferGeothermalFavourable: favourable,
          aquiferGeothermalPotential: potential,
        })?.aquiferGeothermal.verdict,
      ).toBe(expected);
    },
  );

  it('drops a code the contract does not know', () => {
    const potential = renewablePotential({
      ...record,
      aquiferGeothermalFavourable: false,
      aquiferGeothermalPotential: 'fort',
      aquiferMinorGeothermal: 'éligible',
      probeMinorGeothermal: 'expertOpinion',
    });

    expect(potential?.aquiferGeothermal).toEqual({
      verdict: 'unfavourable',
      minorGeothermal: null,
      potential: null,
      wellSpace: null,
    });
    expect(potential?.probeGeothermal.minorGeothermal).toBe('expertOpinion');
  });
});
