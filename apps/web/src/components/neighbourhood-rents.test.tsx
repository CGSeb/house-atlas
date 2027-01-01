import type { NeighbourhoodRents as Rents } from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  balmaRents,
  pechbusqueRents,
  withoutEstimate,
} from '../../test/neighbourhood-fixtures';
import { NeighbourhoodRents } from './neighbourhood-rents';

const RENTS = 'Loyers de la commune : Balma';

function rentsBlock(rents: Rents): HTMLElement {
  render(
    <NeighbourhoodRents
      communeName="Balma"
      state={{ status: 'ready', data: rents }}
    />,
  );
  return screen.getByRole('region', { name: RENTS });
}

const items = (block: HTMLElement): string[] =>
  within(block)
    .getAllByRole('listitem')
    .map((item) =>
      [...item.children].map((line) => line.textContent.trim()).join(' | '),
    );

describe('NeighbourhoodRents', () => {
  afterEach(cleanup);

  it('gives the rents of the commune, rounded to the tenth, with their source', () => {
    const block = rentsBlock(balmaRents('310440102'));

    expect(block.textContent).toContain(
      'Loyer d’annonce estimé pour un logement non meublé mis en location au 3e trimestre 2025 : ce n’est pas le loyer moyen des locataires en place. Dans 95 % des cas, le loyer réel du logement type est dans la fourchette indiquée.',
    );
    expect(items(block)).toEqual([
      'Appartement : 13,5 €/m² charges comprises (entre 11,7 et 15,6 €/m²)',
      'Maison : 14,9 €/m² charges comprises (entre 11,4 et 19,5 €/m²)',
    ]);
    expect(block.textContent).toContain(
      'Source : Estimations ANIL, à partir des données du Groupe SeLoger et de leboncoin (carte des loyers 2025, ministère du Logement), données récupérées le 20/11/2026',
    );
  });

  it('says under each line that an estimate comes from nearby communes, then that it is fragile', () => {
    const balma = balmaRents('310440102');
    const [apartment] = pechbusqueRents.propertyTypes;
    const [, house] = balma.propertyTypes;
    const block = rentsBlock({
      ...balma,
      propertyTypes: [
        apartment ?? { propertyType: 'apartment', estimate: null },
        {
          propertyType: 'house',
          estimate:
            house?.estimate == null
              ? null
              : { ...house.estimate, reliability: 'poorFit' },
        },
      ],
    });

    expect(items(block)).toEqual([
      'Appartement : 12,6 €/m² charges comprises (entre 10,8 et 14,7 €/m²) | Estimé avec des communes voisines comparables, faute d’annonces suffisantes dans la commune. | Estimation peu fiable : peu d’annonces dans cette commune.',
      'Maison : 14,9 €/m² charges comprises (entre 11,4 et 19,5 €/m²) | Estimation peu fiable : le modèle explique mal les loyers observés.',
    ]);
  });

  it('says which type has no estimate', () => {
    const balma = balmaRents('310440102');
    const block = rentsBlock({
      ...balma,
      propertyTypes: balma.propertyTypes.map((type) =>
        type.propertyType === 'apartment' ? { ...type, estimate: null } : type,
      ),
    });

    expect(items(block)[0]).toBe('Appartement : aucune estimation');
  });

  it('says when the commune has no estimate at all', () => {
    const block = rentsBlock(withoutEstimate(balmaRents('310440102')));

    expect(
      within(block).getByText('Aucune estimation de loyer pour cette commune.'),
    ).toBeDefined();
    expect(within(block).queryByRole('list')).toBeNull();
  });

  it('names its source without a date when the extract has none', () => {
    const block = rentsBlock({ ...balmaRents('310440102'), retrievedOn: null });

    expect(block.textContent).toMatch(/ministère du Logement\)$/);
  });

  it('says when the rents cannot be read, or are on the way', () => {
    render(
      <NeighbourhoodRents communeName="Balma" state={{ status: 'error' }} />,
    );
    expect(
      screen.getByText(
        'Les loyers de cette commune sont indisponibles pour le moment.',
      ),
    ).toBeDefined();
    cleanup();

    render(
      <NeighbourhoodRents communeName="Balma" state={{ status: 'loading' }} />,
    );
    expect(screen.getByText('Chargement des loyers…')).toBeDefined();
  });
});
