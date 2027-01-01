import type { DiagnosisDetails, Dwelling } from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  alsaceCollective,
  quietRisks,
  withCollective,
} from '../../../../test/collective-fixtures';
import {
  emptyDetails,
  florealDiagnosis,
  florealDwelling,
  stubSheetApi,
  withoutDiagnosis,
} from '../../../../test/dwelling-fixtures';
import {
  CLOSING_GROUPS,
  ELECTRICITY_GROUP,
  energyBlock,
  energyGroups,
  energyLegends,
  energyRows,
} from '../../../../test/sheet-reading';
import { DwellingSheet } from './dwelling-sheet';

function show(dwelling: Dwelling) {
  stubSheetApi({ risks: quietRisks });
  render(<DwellingSheet dwelling={dwelling} />);
}

const note = (): string | null | undefined =>
  within(energyBlock()).queryByText(/viennent du/)?.parentElement?.textContent;

const withDetails = (details: Partial<DiagnosisDetails>): Dwelling => ({
  ...florealDwelling,
  diagnosis: {
    ...florealDiagnosis,
    details: { ...florealDiagnosis.details, ...details },
  },
});

const apartmentDetails: DiagnosisDetails = {
  insulation: {
    overall: 'good',
    walls: 'good',
    roof: null,
    floor: 'veryGood',
    windows: 'insufficient',
  },
  heating: { energy: 'heatNetwork', system: 'collective' },
  hotWaterEnergy: 'electricity',
  ventilation: 'naturalDuct',
  airConditioning: true,
  summerComfort: 'good',
  primaryEnergyPerSquareMeter: 1240,
  annualCost: 810,
};

const buildingDetails: DiagnosisDetails = {
  ...emptyDetails,
  heating: { energy: 'gas', system: 'mixed' },
  primaryEnergyPerSquareMeter: 98,
  annualCost: 25000,
};

const buildingDiagnosis = {
  issuedOn: '2026-01-08',
  energyLabel: 'C',
  climateLabel: 'B',
  details: buildingDetails,
};

describe('DwellingSheet heating, insulation and consumption', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('describes the consumption rows and the legends of a house with a complete DPE', () => {
    show(florealDwelling);

    expect(energyGroups()).toEqual([
      'Le diagnostic',
      'Ce que la maison consomme',
      ...CLOSING_GROUPS,
    ]);
    expect(note()).toBeUndefined();
    expect(energyLegends().slice(-6, -2)).toEqual([
      'Toit Très bonne isolation',
      'Murs Isolation insuffisante',
      'Fenêtres Bonne isolation',
      'Plancher bas Isolation moyenne',
    ]);
    expect(energyLegends().slice(-2)).toEqual([
      'Ventilation VMC simple flux',
      'Chauffage et eau chaude Au gaz',
    ]);
  });

  it('says « Non renseigné » for the hot water, air conditioning and summer comfort a new DPE lacks', () => {
    show(
      withDetails({
        hotWaterEnergy: null,
        airConditioning: null,
        ventilation: null,
        summerComfort: null,
      }),
    );

    expect(energyLegends().slice(-2)).toEqual([
      'Ventilation Non renseignée',
      'Chauffage et eau chaude Au gaz',
    ]);
    expect(energyRows('Ce que la maison consomme').slice(2, 4)).toEqual([
      'Confort d’étéNon renseigné',
      'ClimatisationNon renseignée',
    ]);
  });

  it('keeps every legend of an empty group with « Non renseignée », without the empty group sentence', () => {
    show(
      withDetails({
        insulation: emptyDetails.insulation,
        primaryEnergyPerSquareMeter: null,
        annualCost: null,
      }),
    );

    expect(energyLegends().slice(-6, -2)).toEqual([
      'Toit Isolation non renseignée',
      'Murs Isolation non renseignée',
      'Fenêtres Isolation non renseignée',
      'Plancher bas Isolation non renseignée',
    ]);
    expect(energyRows('Ce que la maison consomme').slice(0, 2)).toEqual([
      'Consommation estiméeNon renseignée',
      'Coût annuel estiméNon renseigné',
    ]);
    expect(energyBlock().textContent).not.toContain('Non renseigné par ce DPE');
  });

  it('describes the latest apartment DPE of a building, with its cost and its note', () => {
    show(alsaceLorraineWithApartmentDetails());

    expect(note()).toBe(
      'Isolation, chauffage et consommation viennent du dernier DPE d’appartement, du 25/06/2026. Les autres logements peuvent être différents.',
    );
    expect(energyLegends().slice(-6, -2)).toEqual([
      'Toit Isolation non renseignée',
      'Murs Bonne isolation',
      'Fenêtres Isolation insuffisante',
      'Plancher bas Très bonne isolation',
    ]);
    expect(energyLegends().slice(-2)).toEqual([
      'Ventilation Ventilation naturelle par conduit',
      'Chauffage et eau chaude Par un réseau de chaleur, collectif',
    ]);
    expect(energyRows('Ce que cet appartement consomme')).toEqual([
      'Consommation estimée1 240 kWh/m²/an',
      'Coût annuel estiméEnviron 810 € par an',
      'Confort d’étéBonSelon l’isolation, l’inertie et les protections solaires',
      'ClimatisationOui',
      'Isolation de l’ensembleBonne',
    ]);
  });

  it('describes the building DPE without estimating its cost', () => {
    show(withCollective({ buildingDiagnosis, latestApartmentDiagnosis: null }));

    expect(note()).toBe(
      'Isolation, chauffage et consommation viennent du DPE de l’immeuble, du 08/01/2026.',
    );
    expect(energyLegends().at(-1)).toBe(
      'Chauffage et eau chaude Au gaz, individuel et collectif',
    );
    expect(energyRows('Ce que l’immeuble consomme').slice(0, 2)).toEqual([
      'Consommation estimée98 kWh/m²/an',
      'Coût annuel estiméNon estimé pour un immeuble entier',
    ]);
  });

  it('borrows nothing from another DPE when a field of the described one is empty', () => {
    show(
      withCollective({
        buildingDiagnosis,
        latestApartmentDiagnosis: {
          ...apartmentLatest(),
          details: emptyDetails,
        },
      }),
    );

    expect(energyRows('Ce que cet appartement consomme').slice(0, 2)).toEqual([
      'Consommation estiméeNon renseignée',
      'Coût annuel estiméNon renseigné',
    ]);
    expect(energyLegends().at(-1)).toBe(
      'Chauffage et eau chaude Non renseigné',
    );
  });

  it('describes the DPE shown, without a note, for a building with no building nor apartment DPE', () => {
    show(
      withCollective(
        {
          buildingDiagnosis: null,
          latestApartmentDiagnosis: null,
          apartmentAreas: null,
          apartmentLabels: {
            total: 0,
            energy: { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0 },
            climate: { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0 },
          },
        },
        { diagnosis: florealDiagnosis },
      ),
    );

    expect(note()).toBeUndefined();
    expect(energyGroups()[1]).toBe('Ce que la maison consomme');
    expect(energyLegends().at(-5)).toBe('Murs Isolation insuffisante');
  });

  it('gives a collective heating of unknown energy its mode', () => {
    show(withDetails({ heating: { energy: null, system: 'collective' } }));

    expect(energyLegends().at(-1)).toBe(
      'Chauffage et eau chaude Énergie non renseignée, collectif',
    );
  });

  it('adds no card nor row without a DPE', () => {
    show(withoutDiagnosis);

    expect(within(energyBlock()).getByText('Aucun DPE publié')).toBeDefined();
    expect(energyGroups()).toEqual([ELECTRICITY_GROUP]);
    expect(within(energyBlock()).queryAllByRole('definition')).toEqual([]);
    expect(screen.queryByText(/viennent du/)).toBeNull();
  });
});

function apartmentLatest() {
  const latest = alsaceCollective.latestApartmentDiagnosis;
  if (latest === null) throw new Error('no latest apartment DPE');
  return latest;
}

function alsaceLorraineWithApartmentDetails(): Dwelling {
  return withCollective({
    latestApartmentDiagnosis: {
      ...apartmentLatest(),
      details: apartmentDetails,
    },
  });
}
