import type { Dwelling } from '@house-atlas/shared';
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  florealDiagnosis,
  florealDwelling,
  gerardPhilipe,
  stubSheetApi,
  withoutDiagnosis,
} from '../../../../test/dwelling-fixtures';
import { DwellingSheet } from './dwelling-sheet';

const sentence = () =>
  screen.getByRole('heading', { level: 1 }).parentElement?.nextElementSibling;

describe('DwellingSheet header', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('gives the commune and the neighbourhood, each linked to its page', () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={florealDwelling} />);

    expect(
      screen.queryByRole('navigation', { name: 'Fil d’Ariane' }),
    ).toBeNull();
    expect(screen.getByRole('link', { name: 'Balma' })).toHaveProperty(
      'href',
      'http://localhost:3000/communes/31044',
    );
    expect(screen.getByRole('link', { name: 'Le Château' })).toHaveProperty(
      'href',
      'http://localhost:3000/quartiers/310440104',
    );
  });

  it('links the commune alone for a commune Insee does not split, by the first 5 characters of its IRIS code', () => {
    stubSheetApi();
    render(
      <DwellingSheet
        dwelling={{ ...florealDwelling, iris: withoutDiagnosis.iris }}
      />,
    );

    expect(sentence()?.textContent).toBe(
      'Maison de 79 m², construite en 2000, Pechbusque',
    );
    expect(
      screen
        .getAllByRole('link', { name: 'Pechbusque' })
        .map((link) => link.getAttribute('href')),
    ).toEqual(['/communes/31411']);
  });

  it('keeps the commune as text without a known neighbourhood', () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={{ ...florealDwelling, iris: null }} />);

    expect(sentence()?.textContent).toBe(
      'Maison de 79 m², construite en 2000, Balma',
    );
    expect(screen.queryByRole('link', { name: 'Balma' })).toBeNull();
  });

  it('keeps the full label and omits the sentence when neither the IRIS zone nor the address names a commune', () => {
    stubSheetApi();
    render(
      <DwellingSheet
        dwelling={{
          ...withoutDiagnosis,
          address: { ...withoutDiagnosis.address, label: 'Lieu-dit Floréal' },
          iris: null,
        }}
      />,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Lieu-dit Floréal' }),
    ).toBeDefined();
    expect(sentence()).toBeNull();
    expect(
      screen.queryByRole('navigation', { name: 'Fil d’Ariane' }),
    ).toBeNull();
  });

  it('titles the sheet with the address and sums it up in one line', () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={florealDwelling} />);

    const title = screen.getByRole('heading', { level: 1 });
    expect(title.textContent).toBe('18 Rue Floréal');
    expect(title.parentElement?.nextElementSibling?.textContent).toBe(
      'Maison de 79 m², construite en 2000, quartier Le Château, Balma',
    );
  });

  it('takes the year of the land files before the one of the DPE', () => {
    stubSheetApi();
    const dwelling: Dwelling = {
      ...florealDwelling,
      diagnosis: { ...florealDiagnosis, buildingType: 'appartement' },
      constructionYear: 2003,
      buildingDetails: {
        groupBuildingCount: 1,
        usage: null,
        constructionYear: 1998,
        wallMaterials: [],
        roofMaterials: [],
        levelCount: 1,
        height: null,
        dwellingCount: null,
        renewablePotential: null,
        electricity: null,
        heritage: null,
        socialHousing: null,
        heatNetwork: null,
      },
    };
    render(<DwellingSheet dwelling={dwelling} />);

    expect(screen.getByText(/, construit en 1998,/)).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Les murs' }));
    expect(screen.getByRole('heading', { name: '1998' })).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Le toit' }));
    expect(screen.getByText('La maison est de plain-pied.')).toBeDefined();
  });

  it('leaves what is missing out of the summary line', () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={{ ...gerardPhilipe, iris: null }} />);

    expect(
      screen.getByRole('heading', { level: 1 }).parentElement
        ?.nextElementSibling?.textContent,
    ).toBe('Maison de 70 m², construite en 1962, Balma');
  });

  it('shows the commune alone when only it is known', () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={withoutDiagnosis} />);

    expect(sentence()?.textContent).toBe('Pechbusque');
  });

  it('capitalizes the first known part', () => {
    stubSheetApi();
    render(
      <DwellingSheet
        dwelling={{ ...withoutDiagnosis, constructionYear: 2000 }}
      />,
    );
    expect(sentence()?.textContent).toBe('Construit en 2000, Pechbusque');
  });

  it('opens the map on the address', () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={florealDwelling} />);

    for (const mapLink of screen.getAllByRole('link', {
      name: 'Voir sur la carte',
    })) {
      expect(mapLink).toHaveProperty('pathname', '/carte');
      expect(mapLink).toHaveProperty('hash', '#18/43.61436/1.49562/0/50');
    }
    expect(
      screen.getByRole('button', { name: 'Copier le lien' }),
    ).toBeDefined();
  });
});
