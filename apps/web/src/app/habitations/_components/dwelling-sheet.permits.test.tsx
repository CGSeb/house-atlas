import type { Dwelling } from '@house-atlas/shared';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  alsaceLorraine,
  quietRisks,
} from '../../../../test/collective-fixtures';
import {
  florealDwelling,
  stubSheetApi,
} from '../../../../test/dwelling-fixtures';
import { alertTexts } from '../../../../test/sheet-reading';
import { DwellingSheet } from './dwelling-sheet';

const afterEachTest = () => {
  cleanup();
  vi.unstubAllGlobals();
};

async function summary(permits: Dwelling['permits']) {
  stubSheetApi({ risks: quietRisks });
  render(<DwellingSheet dwelling={{ ...florealDwelling, permits }} />);
  const alerts = await alertTexts();
  const text = screen.getByRole('region', { name: 'En bref' }).textContent;
  afterEachTest();
  return { alerts, text };
}

describe('DwellingSheet of a parcel with permits', () => {
  afterEach(afterEachTest);

  it('adds no alert and changes nothing in the summary', async () => {
    const plain = await summary([]);
    const permitted = await summary([
      {
        number: 'PC03104420C0039',
        kind: 'building',
        authorizedOn: '2020-10-09',
        nature: 'newConstruction',
        createdDwellings: 12,
        createdHousingArea: 169,
        createdPremisesArea: null,
        progress: 'started',
        link: 'parcel',
      },
    ]);

    expect(permitted).toEqual(plain);
    expect(permitted.text).not.toMatch(/permis|autorisation|travaux/i);
  });
});

describe('DwellingSheet permits group', () => {
  afterEach(afterEachTest);

  it.each([
    [
      florealDwelling.parcels,
      /^Aucune autorisation d’urbanisme repérée sur cette parcelle/,
    ],
    [[], /^Parcelle inconnue : les autorisations/],
  ])('reads the parcels of the address', (parcels, message) => {
    stubSheetApi({ risks: quietRisks });
    render(
      <DwellingSheet dwelling={{ ...florealDwelling, parcels, permits: [] }} />,
    );

    expect(screen.getByText(message)).toBeDefined();
  });
});

describe('Building facade on the sheet', () => {
  afterEach(() => {
    afterEachTest();
    window.history.replaceState(null, '', '/');
  });
  it.each([
    [florealDwelling, 'polygon'],
    [alsaceLorraine, 'rect'],
  ] as const)(
    'uses the same building kind as the header and retains the legend %#',
    (dwelling, roof) => {
      stubSheetApi({ risks: quietRisks });
      render(<DwellingSheet dwelling={dwelling} />);
      const building = screen.getByRole('tab', { name: 'Bâtiment' });
      fireEvent.click(building);
      const panel = screen.getByRole('tabpanel', { name: 'Bâtiment' });
      expect(panel.querySelector('[data-part="roof"]')?.localName).toBe(roof);
      fireEvent.click(screen.getByRole('button', { name: /Murs/ }));
      fireEvent.click(screen.getByRole('tab', { name: 'Rénovation' }));
      fireEvent.click(building);
      expect(
        screen.getByRole('button', { name: /Murs/, pressed: true }),
      ).toBeDefined();
      expect(window.location.hash).toBe('#batiment');
    },
  );
});
