import type { DwellingCollective } from '@house-atlas/shared';
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { alsaceCollective } from '../../../../test/collective-fixtures';
import { emptyDetails } from '../../../../test/dwelling-fixtures';
import {
  follows,
  marked,
  originNote,
  scale,
  showEnergy,
} from '../../../../test/energy-block-reading';
import {
  energyGroup,
  energyGroups,
  energyRows,
  rowTexts,
} from '../../../../test/sheet-reading';

const buildingDiagnosis = {
  issuedOn: '2026-01-08',
  energyLabel: 'C',
  climateLabel: 'B',
  details: {
    ...emptyDetails,
    primaryEnergyPerSquareMeter: 98,
    annualCost: 25000,
  },
};

const noApartment: DwellingCollective = {
  buildingDiagnosis,
  apartmentAreas: null,
  apartmentLabels: {
    total: 0,
    energy: { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0 },
    climate: { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0 },
  },
  latestApartmentDiagnosis: null,
};

const PER_SQUARE_METER_ONLY =
  'Consommation en énergie primaire pour un usage standard : chauffage, eau chaude, climatisation, éclairage et ventilation.';

describe('DiagnosisBlock of a building', () => {
  afterEach(cleanup);

  it('describes the building DPE alone, without its cost, with its note', () => {
    showEnergy(null, { collective: noApartment });

    expect(marked(scale(/^Étiquette énergie : C/))).toBe('◀ cet immeuble');
    expect(originNote()).toBe(
      'Isolation, chauffage et consommation viennent du DPE de l’immeuble, du 08/01/2026.',
    );
    expect(energyRows('Le diagnostic')).toEqual([
      'Tout l’immeubleDPE de l’immeuble du 08/01/2026',
    ]);
    expect(energyRows('Ce que l’immeuble consomme').slice(0, 2)).toEqual([
      'Consommation estimée98 kWh/m²/an',
      'Coût annuel estiméNon estimé pour un immeuble entier',
    ]);
    expect(
      within(energyGroup('Ce que l’immeuble consomme')).getByText(
        PER_SQUARE_METER_ONLY,
      ),
    ).toBeDefined();
  });

  it('describes the latest apartment DPE of a building with only apartments', () => {
    showEnergy(null, { collective: alsaceCollective, constructionYear: 1750 });

    const energy = scale(/^Étiquette énergie, sur une échelle/);
    expect(marked(energy)).toBeUndefined();
    expect(within(energy).getByText('3 appartements')).toBeDefined();
    expect(
      within(energy).getByText(
        'Étiquette énergie D : 3 appartements diagnostiqués',
      ),
    ).toBeDefined();
    expect(originNote()).toBe(
      'Isolation, chauffage et consommation viennent du dernier DPE d’appartement, du 25/06/2026. Les autres logements peuvent être différents.',
    );
    expect(energyRows('Le diagnostic')).toEqual([
      'Appartements diagnostiqués6 appartements, de 62 à 223 m²',
      'Dernier DPE d’appartementDPE du 25/06/2026',
      'Surface de cet appartement105 m²',
      'Année de construction, selon le DPE1750',
    ]);
    expect(energyRows('Ce que cet appartement consomme')[1]).toBe(
      'Coût annuel estiméNon renseigné',
    );
  });

  it('puts the note above the scales', () => {
    showEnergy(null, { collective: alsaceCollective });

    const text = screen.getByText(/viennent du dernier DPE/);
    expect(follows(scale(/^Étiquette énergie/), text)).toBe(true);
  });

  it('marks the building letter and describes the latest apartment when a building has both', () => {
    showEnergy(null, {
      collective: { ...alsaceCollective, buildingDiagnosis },
      constructionYear: 1750,
    });

    const energy = scale(/^Étiquette énergie : C/);
    expect(marked(energy)).toBe('◀ cet immeuble');
    expect(rowTexts('Étiquette énergie : C, sur une échelle de A à G')[2]).toBe(
      'C◀ cet immeuble2 appartements',
    );
    expect(energyRows('Le diagnostic').slice(0, 3)).toEqual([
      'Tout l’immeubleDPE de l’immeuble du 08/01/2026',
      'Appartements diagnostiqués6 appartements, de 62 à 223 m²',
      'Dernier DPE d’appartementDPE du 25/06/2026',
    ]);
    expect(energyGroups()[1]).toBe('Ce que cet appartement consomme');
    expect(energyRows('Ce que cet appartement consomme')[0]).toBe(
      'Consommation estiméeNon renseignée',
    );
  });

  it('says « non daté » in the note of an undated building or apartment DPE', () => {
    showEnergy(null, {
      collective: {
        ...noApartment,
        buildingDiagnosis: { ...buildingDiagnosis, issuedOn: null },
      },
    });
    expect(originNote()).toBe(
      'Isolation, chauffage et consommation viennent du DPE de l’immeuble, non daté.',
    );
    cleanup();

    const latest = alsaceCollective.latestApartmentDiagnosis;
    if (latest === null) throw new Error('no latest apartment DPE');
    showEnergy(null, {
      collective: {
        ...alsaceCollective,
        latestApartmentDiagnosis: { ...latest, issuedOn: null },
      },
    });
    expect(originNote()).toBe(
      'Isolation, chauffage et consommation viennent du dernier DPE d’appartement, non daté. Les autres logements peuvent être différents.',
    );
    expect(energyRows('Le diagnostic')[1]).toBe(
      'Dernier DPE d’appartementDPE non daté',
    );
  });
});
