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
import { resetFake } from '../../../../test/maplibre-fake';
import {
  CLOSING_GROUPS,
  ELECTRICITY_GROUP,
  energyBlock,
  energyGroups,
} from '../../../../test/sheet-reading';
import { DwellingSheet } from './dwelling-sheet';

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

function show(dwelling: Dwelling) {
  stubSheetApi({ risks: quietRisks });
  render(<DwellingSheet dwelling={dwelling} />);
}

function group(title: string): HTMLElement {
  const heading = within(energyBlock()).getByRole('heading', {
    level: 3,
    name: title,
  });
  const element = heading.parentElement;
  if (element === null) throw new Error(`no group ${title}`);
  return element;
}

const groupCards = (title: string): (string | null)[] =>
  within(group(title))
    .queryAllByRole('listitem')
    .map(({ textContent }) => textContent);

const groupText = (title: string): string | null => group(title).textContent;

const callout = (): string | null | undefined =>
  within(energyBlock()).queryByText(/^Ces informations viennent/)?.textContent;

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
    resetFake();
    vi.unstubAllGlobals();
  });

  it('describes every card of a house with a complete DPE, at the end of the block', () => {
    show(florealDwelling);

    expect(energyGroups()).toEqual(['Le diagnostic', ...CLOSING_GROUPS]);
    expect(callout()).toBeUndefined();
    expect(groupCards('Isolation')).toEqual([
      'Ensemble du logementMoyenne',
      'MursInsuffisante',
      'ToitTrès bonne',
      'Plancher basMoyenne',
      'FenêtresBonne',
    ]);
    expect(groupCards('Chauffage et ventilation')).toEqual([
      'ChauffageGaz',
      'Eau chaudeGaz',
      'VentilationVMC simple flux',
      'ClimatisationNon',
      'Confort d’étéMoyenSelon l’isolation, l’inertie et les protections solaires',
    ]);
    expect(groupCards('Consommation estimée')).toEqual([
      'Consommation187 kWh/m²/anÉnergie primaire : chauffage, eau chaude, climatisation, éclairage et ventilation',
      'Coût annuelEnviron 1\u202f520 € par anEstimation du DPE pour un usage standard',
    ]);
  });

  it('says « Non renseigné » for the hot water and air conditioning a new DPE lacks', () => {
    show(
      withDetails({
        hotWaterEnergy: null,
        airConditioning: null,
        ventilation: null,
        summerComfort: null,
      }),
    );

    expect(groupCards('Chauffage et ventilation')).toEqual([
      'ChauffageGaz',
      'Eau chaudeNon renseigné',
      'VentilationNon renseignée',
      'ClimatisationNon renseignée',
      'Confort d’étéNon renseigné',
    ]);
  });

  it('replaces a group whose cards are all empty with one line', () => {
    show(
      withDetails({
        insulation: emptyDetails.insulation,
        primaryEnergyPerSquareMeter: null,
        annualCost: null,
      }),
    );

    expect(energyGroups()).toEqual(['Le diagnostic', ...CLOSING_GROUPS]);
    expect(groupText('Isolation')).toBe('IsolationNon renseigné par ce DPE.');
    expect(groupText('Consommation estimée')).toBe(
      'Consommation estiméeNon renseigné par ce DPE.',
    );
    expect(groupCards('Chauffage et ventilation')).toHaveLength(5);
  });

  it('says « Non renseignée » for a missing consumption, without its detail', () => {
    show(withDetails({ primaryEnergyPerSquareMeter: null }));

    expect(groupCards('Consommation estimée')[0]).toBe(
      'ConsommationNon renseignée',
    );
  });

  it('describes the latest apartment DPE of a building, with its cost and a callout', () => {
    show(
      withCollective({
        buildingDiagnosis,
        latestApartmentDiagnosis: {
          ...apartmentLatest(),
          details: apartmentDetails,
        },
      }),
    );

    expect(callout()).toBe(
      'Ces informations viennent du dernier DPE d’appartement.',
    );
    expect(groupCards('Isolation')).toEqual([
      'Ensemble du logementBonne',
      'MursBonne',
      'ToitNon renseignée',
      'Plancher basTrès bonne',
      'FenêtresInsuffisante',
    ]);
    expect(groupCards('Chauffage et ventilation')).toEqual([
      'ChauffageRéseau de chaleurChauffage collectif',
      'Eau chaudeÉlectricité',
      'VentilationVentilation naturelle par conduit',
      'ClimatisationOui',
      'Confort d’étéBonSelon l’isolation, l’inertie et les protections solaires',
    ]);
    expect(groupCards('Consommation estimée')).toEqual([
      'Consommation1\u202f240 kWh/m²/anÉnergie primaire : chauffage, eau chaude, climatisation, éclairage et ventilation',
      'Coût annuelEnviron 810 € par anEstimation du DPE pour un usage standard',
    ]);
  });

  it('places the callout just before the Isolation title', () => {
    show(alsaceLorraineWithApartmentDetails());

    const note = within(energyBlock()).getByText(
      'Ces informations viennent du dernier DPE d’appartement.',
    );
    const isolation = group('Isolation');
    expect(note.closest('div')?.parentElement?.nextElementSibling).toBe(
      isolation,
    );
  });

  it('describes the building DPE without estimating its cost', () => {
    show(withCollective({ buildingDiagnosis, latestApartmentDiagnosis: null }));

    expect(callout()).toBe('Ces informations viennent du DPE de l’immeuble.');
    expect(groupCards('Chauffage et ventilation')[0]).toBe(
      'ChauffageGazChauffage individuel et collectif',
    );
    expect(groupCards('Consommation estimée')).toEqual([
      'Consommation98 kWh/m²/anÉnergie primaire : chauffage, eau chaude, climatisation, éclairage et ventilation',
      'Coût annuelNon estimé pour un immeuble entier',
    ]);
  });

  it('counts the building cost as empty when the consumption is missing too', () => {
    show(
      withCollective({
        buildingDiagnosis: {
          ...buildingDiagnosis,
          details: { ...buildingDetails, primaryEnergyPerSquareMeter: null },
        },
        latestApartmentDiagnosis: null,
      }),
    );

    expect(groupText('Consommation estimée')).toBe(
      'Consommation estiméeNon renseigné par ce DPE.',
    );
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

    expect(callout()).toBe(
      'Ces informations viennent du dernier DPE d’appartement.',
    );
    expect(groupText('Consommation estimée')).toBe(
      'Consommation estiméeNon renseigné par ce DPE.',
    );
    expect(groupText('Chauffage et ventilation')).toBe(
      'Chauffage et ventilationNon renseigné par ce DPE.',
    );
  });

  it('describes the DPE shown, without a callout, for a building with no building nor apartment DPE', () => {
    show(
      withCollective(
        { buildingDiagnosis: null, latestApartmentDiagnosis: null },
        { diagnosis: florealDiagnosis },
      ),
    );

    expect(callout()).toBeUndefined();
    expect(groupCards('Isolation')[0]).toBe('Ensemble du logementMoyenne');
  });

  it('gives a collective heating of unknown energy its mode', () => {
    show(withDetails({ heating: { energy: null, system: 'collective' } }));

    expect(groupCards('Chauffage et ventilation')[0]).toBe(
      'ChauffageNon renseignéChauffage collectif',
    );
  });

  it('keeps the equipment cards when only the heating mode is known', () => {
    show(
      withDetails({
        ...emptyDetails,
        insulation: florealDiagnosis.details.insulation,
        heating: { energy: null, system: 'collective' },
      }),
    );

    expect(groupText('Chauffage et ventilation')).not.toContain(
      'Non renseigné par ce DPE.',
    );
    expect(groupCards('Chauffage et ventilation')).toHaveLength(5);
    expect(groupCards('Chauffage et ventilation')[0]).toBe(
      'ChauffageNon renseignéChauffage collectif',
    );
  });

  it('adds no card without a DPE', () => {
    show(withoutDiagnosis);

    expect(within(energyBlock()).getByText('Aucun DPE publié')).toBeDefined();
    expect(energyGroups()).toEqual([ELECTRICITY_GROUP]);
    expect(within(energyBlock()).queryAllByRole('listitem')).toEqual([]);
    expect(screen.queryByText(/^Ces informations viennent/)).toBeNull();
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
