import type { DwellingCondominium } from '@house-atlas/shared';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  florealDwelling,
  stubSheetApi,
} from '../../../../test/dwelling-fixtures';
import { stubWidth } from '../../../../test/risks-fixtures';
import { CondominiumBlock } from './condominium-block';
import { REGISTRY_RULE } from './condominium-scene';
import { DwellingSheet } from './dwelling-sheet';

const REGISTERED: DwellingCondominium = {
  id: 'AA2582104',
  name: 'BOTANICA',
  lotCount: 44,
  dwellingLotCount: 18,
  parkingLotCount: 26,
  constructionPeriod: 'since2011',
  managerType: 'professional',
  mandate: 'current',
};

const SOURCE = {
  title: 'Source' as const,
  name: 'RNIC (Anah)',
  date: undefined,
  details: [],
};

const ROWS = [
  '1 Lots d’habitation 18 lots',
  '2 Lots de stationnement 26 lots',
  '3 Syndic Professionnel',
  '4 Mandat du syndic En cours',
];

const block = (): HTMLElement =>
  screen.getByRole('region', { name: 'Copropriété' });

function show(
  condominium: DwellingCondominium | null,
  rnbId: string | null = '29SEZFRXTAXT',
  hasDetails = true,
) {
  return render(
    <CondominiumBlock
      {...{ condominium, collective: false, rnbId, hasDetails, source: SOURCE }}
    />,
  );
}

const rows = (scope: HTMLElement): HTMLElement[] =>
  within(scope)
    .queryAllByRole('button')
    .filter((button) => button.getAttribute('aria-pressed') !== null);

const rowTexts = (scope: HTMLElement): string[] =>
  rows(scope).map(({ textContent }) =>
    (textContent ?? '').replace(/\s+/g, ' '),
  );

const pastille = (scope: HTMLElement, number: string): HTMLElement =>
  within(scope).getByText(number, { selector: 'button' });

const row = (scope: HTMLElement, name: RegExp): HTMLElement =>
  within(scope).getByRole('button', { name });

describe('CondominiumBlock numbered legends', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('numbers the four markers in order and hides the pastilles from screen readers', () => {
    stubWidth(1280);
    show(REGISTERED);

    expect(rowTexts(block())).toEqual(ROWS);
    for (const number of ['1', '2', '3', '4']) {
      const dot = pastille(block(), number);
      expect(dot.tabIndex).toBe(-1);
      expect(dot.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });

  it('drops the overlay cards, the leader lines and the band', () => {
    stubWidth(1280);
    show(REGISTERED);

    expect(block().querySelector('[data-part="legends"]')).toBeNull();
    expect(block().querySelector('[data-legend-line]')).toBeNull();
    expect(
      within(block()).getAllByText(/Chaque case du dessin est un lot/),
    ).toHaveLength(1);
  });

  it('opens on the first legend, its explanation in the chosen row', () => {
    stubWidth(1280);
    show(REGISTERED);

    expect(
      row(block(), /^1 Lots d’habitation/).getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      within(block()).getByText(
        /Chaque case du dessin est un lot d’habitation/,
      ),
    ).toBeDefined();
  });

  it('chooses a legend from its pastille on the drawing and announces it', () => {
    stubWidth(1280);
    show(REGISTERED);

    fireEvent.click(pastille(block(), '3'));

    expect(row(block(), /^3 Syndic/).getAttribute('aria-pressed')).toBe('true');
    expect(
      within(block())
        .getAllByRole('status')
        .map(({ textContent }) => textContent),
    ).toContain('Syndic : Professionnel');
  });

  it('activates a row from the keyboard, keeping the focus on it', () => {
    stubWidth(1280);
    show(REGISTERED);

    const line = row(block(), /^4 Mandat du syndic/);
    line.focus();
    fireEvent.click(document.activeElement ?? document.body);

    expect(document.activeElement).toBe(line);
    expect(line.getAttribute('aria-pressed')).toBe('true');
    expect(
      within(block())
        .getAllByRole('status')
        .map(({ textContent }) => textContent),
    ).toContain('Mandat du syndic : En cours');
  });

  it('shows one explanation at a time and keeps the choice on a second press', () => {
    stubWidth(1280);
    show(REGISTERED);

    fireEvent.click(row(block(), /^2 Lots de stationnement/));
    expect(
      within(block()).getByText(/Les places de la copropriété/),
    ).toBeDefined();
    expect(
      within(block()).queryByText(/Chaque case du dessin est un lot/),
    ).toBeNull();

    fireEvent.click(row(block(), /^2 Lots de stationnement/));
    expect(
      row(block(), /^2 Lots de stationnement/).getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      within(block()).getByText(/Les places de la copropriété/),
    ).toBeDefined();
  });

  it('keeps the choice across the 960 px line', () => {
    const resize = stubWidth(1280);
    show(REGISTERED);

    fireEvent.click(row(block(), /^4 Mandat du syndic/));

    resize(390);
    expect(
      row(block(), /^4 Mandat du syndic/).getAttribute('aria-pressed'),
    ).toBe('true');

    resize(1280);
    expect(
      row(block(), /^4 Mandat du syndic/).getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('keeps the choice when the tab changes', () => {
    stubWidth(1280);
    stubSheetApi();
    render(
      <DwellingSheet
        dwelling={{ ...florealDwelling, condominium: REGISTERED }}
      />,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Copropriété' }));

    expect(rowTexts(block())).toEqual(ROWS);
    fireEvent.click(row(block(), /^4 Mandat du syndic/));
    fireEvent.click(screen.getByRole('tab', { name: 'Énergie' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Copropriété' }));

    expect(
      row(block(), /^4 Mandat du syndic/).getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('returns to the first legend when the chosen one disappears', () => {
    stubWidth(1280);
    const { rerender } = show(REGISTERED);
    fireEvent.click(row(block(), /^4 Mandat du syndic/));

    rerender(
      <CondominiumBlock
        {...{
          condominium: null,
          collective: false,
          rnbId: '29SEZFRXTAXT',
          hasDetails: true,
          source: SOURCE,
        }}
      />,
    );

    expect(rowTexts(block())).toEqual([
      '1 Copropriété Aucune immatriculée ici',
    ]);
    expect(row(block(), /^1 Copropriété/).getAttribute('aria-pressed')).toBe(
      'true',
    );
  });

  it('marks the unregistered condominium with a single numbered legend', () => {
    stubWidth(1280);
    show(null);

    expect(rowTexts(block())).toEqual([
      '1 Copropriété Aucune immatriculée ici',
    ]);
    expect(row(block(), /^1 Copropriété/).getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(
      within(block()).getByText(
        'Aucune copropriété immatriculée n’est rattachée à ce bâtiment.',
      ),
    ).toBeDefined();
    expect(within(block()).getByText(REGISTRY_RULE)).toBeDefined();
  });

  it.each([
    [null, 'Aucun bâtiment rattaché'],
    ['29SEZFRXTAXT', 'Aucune donnée de la BDNB pour ce bâtiment'],
  ])('draws no marker and no list for %s', (rnbId, message) => {
    stubWidth(1280);
    show(null, rnbId, false);

    expect(screen.getByText(message)).toBeDefined();
    expect(rows(block())).toEqual([]);
    expect(within(block()).queryByText('1', { selector: 'button' })).toBeNull();
  });

  it.each([360, 390, 960, 1280, 1600])('passes axe at %i px', async (width) => {
    stubWidth(width);
    const { container } = show(REGISTERED);
    const { violations } = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(violations.map(({ id }) => id)).toEqual([]);
  });
});
