import type { DwellingCollective } from '@house-atlas/shared';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  alsaceCollective,
  labelCounts,
} from '../../../../test/collective-fixtures';
import { details } from '../../../../test/permit-reading';
import {
  florealDiagnosis,
  florealDwelling,
  stubSheetApi,
} from '../../../../test/dwelling-fixtures';
import { stubWidth } from '../../../../test/risks-fixtures';
import { showEnergy } from '../../../../test/energy-block-reading';
import { DiagnosisBlock } from './diagnosis-block';
import { DwellingSheet } from './dwelling-sheet';

const CAPTURE: DwellingCollective = {
  ...alsaceCollective,
  apartmentLabels: {
    total: 9,
    energy: labelCounts({ C: 2, D: 3, E: 3, F: 1 }),
    climate: labelCounts({}),
  },
};

const UNLABELLED: DwellingCollective = {
  ...alsaceCollective,
  buildingDiagnosis: null,
  apartmentLabels: {
    total: 4,
    energy: labelCounts({}),
    climate: labelCounts({}),
  },
};

const block = (): HTMLElement =>
  screen.getByRole('region', { name: 'Énergie' });

const rows = (scope: HTMLElement): string[] =>
  within(scope)
    .queryAllByRole('button')
    .filter((button) => button.getAttribute('aria-pressed') !== null)
    .map(({ textContent }) => (textContent ?? '').replace(/\s+/g, ' ').trim());

const pastille = (scope: HTMLElement, number: string): HTMLElement =>
  within(scope).getByText(number, { selector: 'button' });

const row = (scope: HTMLElement, name: RegExp): HTMLElement =>
  within(scope).getByRole('button', { name });

const announcements = (): string[] =>
  within(document.body)
    .getAllByRole('status')
    .map(({ textContent }) => textContent ?? '');

describe('DiagnosisBlock numbered legends', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('numbers the house markers in order and hides the pastilles from screen readers', () => {
    stubWidth(1280);
    showEnergy(florealDiagnosis);

    expect(rows(block())).toEqual([
      '1 Toit Très bonne isolation',
      '2 Murs Isolation insuffisante',
      '3 Fenêtres Bonne isolation',
      '4 Plancher bas Isolation moyenne',
      '5 Ventilation VMC simple flux',
      '6 Chauffage et eau chaude Au gaz',
    ]);
    for (const number of ['1', '2', '3', '4', '5', '6']) {
      const dot = pastille(block(), number);
      expect(dot.tabIndex).toBe(-1);
      expect(dot.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });

  it('drops the overlay cards, the leader lines and the band', () => {
    stubWidth(1280);
    showEnergy(florealDiagnosis);

    expect(block().querySelector('[data-part="legends"]')).toBeNull();
    expect(block().querySelector('[data-legend-line]')).toBeNull();
    expect(
      within(block()).getAllByText(/La couche jaune sous le toit/),
    ).toHaveLength(1);
  });

  it('puts « Logements diagnostiqués » first in a building with diagnosed apartments', () => {
    stubWidth(1280);
    showEnergy(null, {
      collective: CAPTURE,
      buildingDetails: { ...details, dwellingCount: 9, levelCount: 3 },
    });

    expect(rows(block())).toEqual([
      '1 Logements diagnostiqués 2 C, 3 D, 3 E, 1 F',
      '2 Toit Isolation non renseignée',
      '3 Murs Isolation non renseignée',
      '4 Fenêtres Isolation non renseignée',
      '5 Plancher bas Isolation non renseignée',
      '6 Ventilation Non renseignée',
      '7 Chauffage et eau chaude Non renseigné',
    ]);
  });

  it('keeps « Logements diagnostiqués » first when no apartment letter is known', () => {
    stubWidth(1280);
    showEnergy(null, { collective: UNLABELLED });

    expect(rows(block())[0]).toMatch(
      /^1 Logements diagnostiqués Étiquette non renseignée/,
    );
    expect(
      rows(block())
        .slice(1)
        .map((text) => text[0]),
    ).toEqual(['2', '3', '4', '5', '6', '7']);
  });

  it('opens on the first legend, its explanation in the chosen row', () => {
    stubWidth(1280);
    showEnergy(florealDiagnosis);

    expect(row(block(), /^1 Toit/).getAttribute('aria-pressed')).toBe('true');
    expect(
      within(block()).getByText(
        'La couche jaune sous le toit. Le diagnostic note chaque paroi sur quatre niveaux : insuffisante, moyenne, bonne, très bonne.',
      ),
    ).toBeDefined();
  });

  it('chooses a legend from its pastille on the drawing and announces it', () => {
    stubWidth(1280);
    showEnergy(null, {
      collective: CAPTURE,
      buildingDetails: { ...details, dwellingCount: 9, levelCount: 3 },
    });

    fireEvent.click(pastille(block(), '4'));

    expect(row(block(), /^4 Fenêtres/).getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(announcements()).toContain('Fenêtres : Isolation non renseignée');
  });

  it('activates a row from the keyboard, keeping the focus on it', () => {
    stubWidth(1280);
    showEnergy(florealDiagnosis);

    const line = row(block(), /^6 Chauffage/);
    line.focus();
    fireEvent.click(document.activeElement ?? document.body);

    expect(document.activeElement).toBe(line);
    expect(line.getAttribute('aria-pressed')).toBe('true');
    expect(announcements()).toContain('Chauffage et eau chaude : Au gaz');
  });

  it('shows one explanation at a time and keeps the choice on a second press', () => {
    stubWidth(1280);
    showEnergy(florealDiagnosis);

    fireEvent.click(row(block(), /^2 Murs/));
    expect(
      within(block()).getByText(
        'La couche jaune le long des murs. Le diagnostic note chaque paroi sur quatre niveaux : insuffisante, moyenne, bonne, très bonne.',
      ),
    ).toBeDefined();
    expect(
      within(block()).queryByText(/La couche jaune sous le toit/),
    ).toBeNull();

    fireEvent.click(row(block(), /^2 Murs/));
    expect(row(block(), /^2 Murs/).getAttribute('aria-pressed')).toBe('true');
    expect(
      within(block()).getByText(
        'La couche jaune le long des murs. Le diagnostic note chaque paroi sur quatre niveaux : insuffisante, moyenne, bonne, très bonne.',
      ),
    ).toBeDefined();
  });

  it('keeps the choice across the 960 px line', () => {
    const resize = stubWidth(1280);
    showEnergy(florealDiagnosis);

    fireEvent.click(row(block(), /^3 Fenêtres/));

    resize(390);
    expect(row(block(), /^3 Fenêtres/).getAttribute('aria-pressed')).toBe(
      'true',
    );

    resize(1280);
    expect(row(block(), /^3 Fenêtres/).getAttribute('aria-pressed')).toBe(
      'true',
    );
  });

  it('keeps the choice when the tab changes', () => {
    stubWidth(1280);
    stubSheetApi();
    render(
      <DwellingSheet
        dwelling={{
          ...florealDwelling,
          collective: CAPTURE,
          buildingDetails: { ...details, dwellingCount: 9, levelCount: 3 },
        }}
      />,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Énergie' }));

    fireEvent.click(row(block(), /^3 Murs/));
    fireEvent.click(screen.getByRole('tab', { name: 'Bâtiment' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Énergie' }));

    expect(row(block(), /^3 Murs/).getAttribute('aria-pressed')).toBe('true');
  });

  it('returns to the first legend when the chosen one disappears', () => {
    stubWidth(1280);
    const { rerender } = render(
      <DiagnosisBlock
        diagnosis={null}
        collective={CAPTURE}
        constructionYear={2000}
        rnbId={null}
        buildingDetails={{ ...details, dwellingCount: 9, levelCount: 3 }}
        source={{
          title: 'Source',
          name: 'DPE – ADEME',
          date: undefined,
          details: [],
        }}
      />,
    );
    fireEvent.click(row(block(), /^1 Logements/));

    rerender(
      <DiagnosisBlock
        diagnosis={florealDiagnosis}
        collective={null}
        constructionYear={2000}
        rnbId={null}
        buildingDetails={null}
        source={{
          title: 'Source',
          name: 'DPE – ADEME',
          date: undefined,
          details: [],
        }}
      />,
    );

    expect(rows(block())).toHaveLength(6);
    expect(row(block(), /^1 Toit/).getAttribute('aria-pressed')).toBe('true');
  });

  it.each([
    [null, undefined],
    [
      null,
      {
        ...alsaceCollective,
        buildingDiagnosis: null,
        apartmentLabels: {
          total: 0,
          energy: labelCounts({}),
          climate: labelCounts({}),
        },
      },
    ],
  ])(
    'draws no marker and no list without any DPE (%s, %s)',
    (diagnosis, collective) => {
      stubWidth(1280);
      showEnergy(diagnosis, { collective: collective ?? null });

      expect(rows(block())).toEqual([]);
      expect(
        within(block()).queryByText('1', { selector: 'button' }),
      ).toBeNull();
      expect(within(block()).queryAllByRole('button')).toHaveLength(0);
    },
  );
});
