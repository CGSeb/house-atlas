import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  PARCEL_NOTE,
  SCOPE,
  SCOPE_NOTE,
  TITLE,
  cardTexts,
  complete,
  details,
  group,
  numbered,
  permitCards,
  show,
} from '../../../../test/permit-reading';

describe('BuildingBlock permits list', () => {
  afterEach(cleanup);

  it('shows 5 permits without a button', () => {
    show(numbered(5));

    expect(permitCards()).toHaveLength(5);
    expect(screen.queryByRole('button', { name: /Afficher/ })).toBeNull();
  });

  it('offers the last one of 6', () => {
    show(numbered(6));

    expect(permitCards()).toHaveLength(5);
    expect(
      screen.getByRole('button', { name: 'Afficher l’autre' }),
    ).toBeDefined();
  });

  it('shows 5 of 15, then all of them with the focus on the first added', () => {
    show(numbered(15));

    expect(permitCards()).toHaveLength(5);
    const button = screen.getByRole('button', {
      name: 'Afficher les 10 autres',
    });
    const cards = permitCards().at(-1)?.closest('ul');
    expect(
      cards?.compareDocumentPosition(button) ===
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBe(true);
    expect(
      button.compareDocumentPosition(within(group()).getByText(PARCEL_NOTE)) ===
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBe(true);

    fireEvent.click(button);

    expect(permitCards()).toHaveLength(15);
    expect(screen.queryByRole('button', { name: /Afficher/ })).toBeNull();
    expect(permitCards()[5]?.contains(document.activeElement)).toBe(true);
    expect(cardTexts(permitCards()[5]).at(-1)).toBe('N° PC 031 044 20 00005');
  });
});

describe('BuildingBlock without permits', () => {
  afterEach(cleanup);

  const message = (): string | null =>
    screen.getByRole('heading', { level: 3, name: TITLE }).nextElementSibling
      ?.textContent ?? null;

  it.each([
    [1, 'sur cette parcelle'],
    [3, 'sur ces parcelles'],
  ])('says none is found on %i parcels', (parcelCount, place) => {
    show([], { parcelCount });

    expect(message()).toBe(
      `Aucune autorisation d’urbanisme repérée ${place} depuis 2013. ${SCOPE}`,
    );
    expect(permitCards()).toHaveLength(0);
    expect(screen.queryByText(PARCEL_NOTE)).toBeNull();
    expect(screen.queryByText(SCOPE_NOTE)).toBeNull();
  });

  it('says permits cannot be searched without a parcel', () => {
    show([], { parcelCount: 0 });

    expect(message()).toBe(
      'Parcelle inconnue : les autorisations d’urbanisme ne peuvent pas être recherchées.',
    );
    expect(document.body.textContent).not.toMatch(/aucune autorisation/i);
  });

  it.each([
    ['no building', null, 'Aucun bâtiment rattaché'],
    [
      'no BDNB data',
      '2187F2EJQ6RM',
      'Aucune donnée de la BDNB pour ce bâtiment',
    ],
  ])('shows the group with %s', (_case, rnbId, missing) => {
    show([complete], { rnbId, building: null });

    expect(screen.getByText(missing).tagName).toBe('P');
    expect(
      screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent),
    ).toEqual(rnbId === null ? [TITLE] : ['Identifiant', TITLE]);
    expect(cardTexts(permitCards()[0])[0]).toBe('Permis de construire');
  });

  it('keeps the attached buildings note before the columns', () => {
    show([complete], { building: { ...details, groupBuildingCount: 3 } });

    expect(
      screen.getAllByText(
        'Ces informations portent sur un ensemble de 3 bâtiments accolés.',
      ),
    ).toHaveLength(1);
    expect(screen.getAllByRole('heading', { level: 3 })[0]?.textContent).toBe(
      'Construction',
    );
  });
});
