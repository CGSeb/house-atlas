import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  alsaceLorraine,
  labelCounts,
  quietRisks,
  withCollective,
} from '../../../../test/collective-fixtures';
import {
  balmaRisks,
  florealDiagnosis,
  florealDwelling,
  gerardPhilipe,
  stubSheetApi,
  withoutDiagnosis,
} from '../../../../test/dwelling-fixtures';
import { alertTexts, firstPanel } from '../../../../test/sheet-reading';
import { DwellingSheet } from './dwelling-sheet';

describe('DwellingSheet alerts', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  const risksAreRead = () =>
    within(
      screen.getByRole('region', { name: 'Risques', hidden: true }),
    ).findByText(/ne remplacent pas/);

  const tab = (name: string) => screen.getByRole('tab', { name });

  const link = (name: RegExp) =>
    within(firstPanel()).getByRole('link', { name, hidden: true });

  it('warns of every risk, in order, each opening its tab', async () => {
    stubSheetApi({
      risks: {
        ...balmaRisks,
        clayExposure: 'high',
        radonClass: 3,
        seismicZone: 4,
      },
    });
    render(<DwellingSheet dwelling={gerardPhilipe} />);

    expect(await alertTexts()).toEqual([
      'Argiles : exposition forte Le sol peut bouger et fissurer la maison.',
      'Passoire énergétique Ce logement est classé G.',
      'Radon : potentiel élevé dans la commune Une mesure dans le logement est conseillée.',
      'Sismicité moyenne dans la commune Des règles de construction parasismique s’appliquent.',
    ]);
    expect(link(/Argiles/).getAttribute('href')).toBe('#risques');
    expect(link(/Passoire/).getAttribute('href')).toBe('#energie');
    expect(link(/Radon/).getAttribute('href')).toBe('#risques');
    expect(link(/Sismicité/).getAttribute('href')).toBe('#risques');

    fireEvent.click(link(/Argiles/));
    expect(tab('Risques').getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(tab('Risques'));
    fireEvent.click(link(/Passoire/));
    expect(tab('Énergie').getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(tab('Énergie'));
  });

  it('warns of an F label and of a strong seismic zone', async () => {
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

    expect(await alertTexts()).toEqual([
      'Passoire énergétique Ce logement est classé F.',
      'Sismicité forte dans la commune Des règles de construction parasismique s’appliquent.',
    ]);
  });

  it('says the building of a building and of a non-residential use', async () => {
    stubSheetApi({ risks: { ...balmaRisks, clayExposure: 'high' } });
    render(<DwellingSheet dwelling={alsaceLorraine} />);

    expect(await alertTexts()).toEqual([
      'Argiles : exposition forte Le sol peut bouger et fissurer le bâtiment.',
    ]);
    cleanup();

    render(
      <DwellingSheet
        dwelling={{
          ...florealDwelling,
          buildingDetails:
            florealDwelling.buildingDetails === null
              ? null
              : { ...florealDwelling.buildingDetails, usage: 'tertiary' },
        }}
      />,
    );

    expect(await alertTexts()).toEqual([
      'Argiles : exposition forte Le sol peut bouger et fissurer le bâtiment.',
    ]);
  });

  it('warns of the apartments rated F or G', async () => {
    stubSheetApi({ risks: quietRisks });
    render(
      <DwellingSheet
        dwelling={withCollective({
          apartmentLabels: {
            total: 6,
            energy: labelCounts({ C: 3, D: 2, F: 1 }),
            climate: labelCounts({}),
          },
        })}
      />,
    );

    expect(await alertTexts()).toEqual([
      'Passoire énergétique 1 appartement sur 6 diagnostiqués est classé F ou G.',
    ]);
    cleanup();

    render(
      <DwellingSheet
        dwelling={withCollective({
          apartmentLabels: {
            total: 3,
            energy: labelCounts({ A: 1, F: 2 }),
            climate: labelCounts({}),
          },
        })}
      />,
    );

    expect(await alertTexts()).toEqual([
      'Passoire énergétique 2 appartements sur 3 diagnostiqués sont classés F ou G.',
    ]);
    expect(link(/Passoire/).getAttribute('href')).toBe('#energie');
  });

  it('shows no alert when nothing calls for one', async () => {
    stubSheetApi({ risks: quietRisks });
    render(<DwellingSheet dwelling={withoutDiagnosis} />);

    await risksAreRead();
    expect(
      screen.queryByRole('heading', { name: 'À savoir d’abord' }),
    ).toBeNull();
  });

  it('keeps the alerts in the first tab only', async () => {
    window.history.replaceState(
      null,
      '',
      '/habitations/31044_0329_00018#energie',
    );
    stubSheetApi({ risks: { ...balmaRisks, clayExposure: 'high' } });
    render(<DwellingSheet dwelling={gerardPhilipe} />);

    expect(await alertTexts()).toHaveLength(2);
    expect(
      screen.queryByRole('heading', { name: 'À savoir d’abord' }),
    ).toBeNull();

    fireEvent.click(tab('La maison'));
    expect(
      screen.getByRole('heading', { name: 'À savoir d’abord' }),
    ).toBeTruthy();
  });
});
