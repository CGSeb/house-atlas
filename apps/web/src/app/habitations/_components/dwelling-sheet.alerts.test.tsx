import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  balmaRisks,
  florealDiagnosis,
  florealDwelling,
  gerardPhilipe,
  stubSheetApi,
  withoutDiagnosis,
} from '../../../../test/dwelling-fixtures';
import { DwellingSheet } from './dwelling-sheet';

describe('DwellingSheet alerts', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  const risksAreRead = () =>
    within(
      screen.getByRole('region', { name: 'Risques', hidden: true }),
    ).findByText(/ne remplacent pas/);

  const alerts = async () => {
    await risksAreRead();
    const list = await screen.findByRole('list', { name: 'Alertes' });
    return within(list).getAllByRole('listitem');
  };

  it('warns of every risk, in order, each linked to its block', async () => {
    stubSheetApi({
      risks: {
        ...balmaRisks,
        clayExposure: 'high',
        radonClass: 3,
        seismicZone: 4,
      },
    });
    render(<DwellingSheet dwelling={gerardPhilipe} />);

    const items = await alerts();
    expect(items.map(({ textContent }) => textContent)).toEqual([
      'Exposition forte au retrait-gonflement des argiles à cette adresse : le sol peut bouger et fissurer les maisons. Voir les risques',
      'Étiquette énergie G : ce logement est classé passoire énergétique (étiquette F ou G). Voir l’énergie',
      'Potentiel radon élevé dans la commune (catégorie 3) : une mesure du radon dans le logement est conseillée. Voir les risques',
      'Sismicité moyenne dans la commune (zone 4) : des règles de construction parasismique s’appliquent. Voir les risques',
    ]);
    expect(
      items.map((item) => within(item).getByRole('link').getAttribute('href')),
    ).toEqual(['#risques', '#energie', '#risques', '#risques']);
    expect(screen.getByRole('tab', { name: 'Risques' })).toBeDefined();
    expect(screen.getByRole('tab', { name: 'Énergie' })).toBeDefined();
  });

  it('warns of a strong seismic zone and of an F label', async () => {
    stubSheetApi({
      risks: { ...balmaRisks, clayExposure: 'medium', seismicZone: 5 },
    });
    render(
      <DwellingSheet
        dwelling={{
          ...florealDwelling,
          diagnosis: { ...florealDiagnosis, energyLabel: 'F' },
        }}
      />,
    );

    expect((await alerts()).map(({ textContent }) => textContent)).toEqual([
      'Étiquette énergie F : ce logement est classé passoire énergétique (étiquette F ou G). Voir l’énergie',
      'Sismicité forte dans la commune (zone 5) : des règles de construction parasismique s’appliquent. Voir les risques',
    ]);
  });

  it('warns of the clay of 18 Rue Floréal only', async () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={florealDwelling} />);

    expect(await alerts()).toHaveLength(1);
  });

  it('shows no alert when nothing calls for one', async () => {
    stubSheetApi({
      risks: {
        ...balmaRisks,
        clayExposure: null,
        radonClass: 2,
        seismicZone: 3,
      },
    });
    render(<DwellingSheet dwelling={withoutDiagnosis} />);

    await risksAreRead();
    expect(screen.queryByRole('list', { name: 'Alertes' })).toBeNull();
  });
});
