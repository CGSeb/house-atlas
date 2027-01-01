import type { DwellingCondominium } from '@house-atlas/shared';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { CondominiumBlock } from './condominium-block';
import { condominiumScene } from './condominium-scene';

const registered: DwellingCondominium = {
  id: 'AA2582104',
  name: 'BOTANICA',
  lotCount: 44,
  dwellingLotCount: 18,
  parkingLotCount: 26,
  constructionPeriod: 'since2011',
  managerType: 'professional',
  mandate: 'current',
};
const registry =
  'Toute copropriété qui compte des logements doit être immatriculée au registre national des copropriétés.';
function show(
  condominium: DwellingCondominium | null,
  collective = false,
  rnbId: string | null = '29SEZFRXTAXT',
  hasDetails = true,
) {
  return render(
    <CondominiumBlock
      {...{ condominium, collective, rnbId, hasDetails }}
      source={{
        title: 'Source',
        name: 'RNIC (Anah)',
        date: undefined,
        details: ['Détail de y'],
      }}
    />,
  ).container;
}
afterEach(cleanup);
it('opens on housing lots even for a house and never names the manager', () => {
  const data = { ...registered, managerName: 'Secret Gestion' };
  const view = show(data);
  expect(view.querySelectorAll('[data-part="cell"]')).toHaveLength(18);
  expect(view.querySelectorAll('[data-part="parking-place"]')).toHaveLength(26);
  expect(
    screen.getByRole('button', {
      name: /Lots d’habitation 18 lots/,
      pressed: true,
    }),
  ).toBeDefined();
  expect(
    screen.getByText(/Chaque case du dessin est un lot d’habitation/),
  ).toBeDefined();
  for (const text of [
    'Identité',
    'Nom d’usage',
    'BOTANICA',
    'Numéro d’immatriculation',
    'AA2582104',
    'En chiffres',
    'Lots, au total',
    '44',
    'Période de construction',
    'Depuis 2011',
    'Le registre',
    registry,
    'Détail de y',
  ])
    expect(screen.getByText(text)).toBeDefined();
  for (const [name, explanation] of [
    [/Lots de stationnement 26 lots/, /Les places de la copropriété/],
    [/Syndic Professionnel/, /son nom n’est jamais affiché/],
    [/Mandat du syndic En cours/, /L’état du mandat/],
  ] as const) {
    fireEvent.click(screen.getByRole('button', { name }));
    expect(screen.getByText(explanation)).toBeDefined();
    expect(view.textContent).not.toContain(data.managerName);
  }
});
it.each([
  ['none', 'Pas de mandat en cours'],
  ['expiredWithSuccessor', 'Expiré, avec successeur déclaré'],
  ['expiredWithoutSuccessor', 'Expiré, sans successeur déclaré'],
] as const)('shows %s and a volunteer', (mandate, label) => {
  show({ ...registered, mandate, managerType: 'volunteer' });
  expect(screen.getByText(label)).toBeDefined();
  expect(screen.getByText('Bénévole')).toBeDefined();
});
it.each([
  [1, 0],
  [0, 1],
  [148, 148],
  [80, 80],
] as const)(
  'draws %s housing and %s parking lots',
  (dwellingLotCount, parkingLotCount) => {
    const view = show(
      { ...registered, dwellingLotCount, parkingLotCount },
      true,
    );
    for (const [name, count, part, empty] of [
      [
        'Lots d’habitation',
        dwellingLotCount,
        'cell',
        'Le registre ne compte aucun lot d’habitation.',
      ],
      [
        'Lots de stationnement',
        parkingLotCount,
        'parking-place',
        'Le registre ne compte aucune place de stationnement.',
      ],
    ] as const) {
      const value =
        count === 0 ? 'Aucun' : count === 1 ? '1 lot' : `${count} lots`;
      fireEvent.click(
        screen.getByRole('button', { name: new RegExp(`${name} ${value}`) }),
      );
      expect(view.querySelectorAll(`[data-part="${part}"]`)).toHaveLength(
        Math.min(80, count),
      );
      expect(screen.queryByText(/Le dessin en montre 80\./) !== null).toBe(
        count > 80,
      );
      expect(screen.queryByText(empty) !== null).toBe(count === 0);
    }
    expect(view.querySelector('[data-part="basement"]') !== null).toBe(
      parkingLotCount > 0,
    );
  },
);
it('keeps the facade without inventing counts or a basement', () => {
  const view = show({
    ...registered,
    name: null,
    lotCount: null,
    dwellingLotCount: null,
    parkingLotCount: null,
    constructionPeriod: null,
    managerType: null,
    mandate: null,
  });
  expect(view.querySelector('[data-part="facade"]')).toBeTruthy();
  expect(
    view.querySelector('[data-part="basement"],[data-part="cell"]'),
  ).toBeNull();
  expect(screen.getAllByRole('button', { name: /Non renseigné/ })).toHaveLength(
    4,
  );
  for (const text of [
    'Nom non renseigné',
    'Nombre de lots non renseigné',
    'Période de construction non renseignée',
    'Le registre ne donne pas ce nombre.',
  ])
    expect(screen.getByText(text)).toBeDefined();
  fireEvent.click(
    screen.getByRole('button', { name: /Lots de stationnement/ }),
  );
  expect(screen.getByText('Le registre ne donne pas ce nombre.')).toBeDefined();
});
it.each([false, true])(
  'shows an empty sign and neighbours, collective %s',
  (collective) => {
    const view = show(null, collective);
    expect(view.querySelectorAll('[data-drawing="closed-house"]')).toHaveLength(
      collective ? 2 : 3,
    );
    expect(
      view.querySelectorAll('[data-drawing="closed-building"]'),
    ).toHaveLength(Number(collective));
    expect(
      view.querySelector('[data-part="sign"][stroke-dasharray]'),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', {
        name: /Copropriété Aucune immatriculée ici/,
        pressed: true,
      }),
    ).toBeDefined();
    expect(
      screen.getByText(
        'Aucune copropriété immatriculée n’est rattachée à ce bâtiment.',
      ),
    ).toBeDefined();
    expect(screen.getByText(registry)).toBeDefined();
    expect(screen.queryByRole('heading', { level: 3 })).toBeNull();
  },
);
it.each([
  [null, 'Aucun bâtiment rattaché'],
  ['29SEZFRXTAXT', 'Aucune donnée de la BDNB pour ce bâtiment'],
])('shows only message and source for %s', (id, message) => {
  const view = show(null, false, id, false);
  expect(screen.getByText(String(message))).toBeDefined();
  expect(screen.getByText('Détail de y')).toBeDefined();
  expect(view.textContent).not.toContain(registry);
  expect(view.querySelector('[data-drawing]')).toBeNull();
});
it('separates the facade markers on a single floor and puts missing parking on the grass', () => {
  for (const parkingLotCount of [0, null] as const) {
    const { items } = condominiumScene(
      { ...registered, dwellingLotCount: 1, parkingLotCount },
      false,
    );
    const [, parking, manager, mandate] = items;
    if (!parking || !manager || !mandate) throw new Error('Missing legends');
    expect(mandate.phonePoint.y - manager.phonePoint.y).toBeGreaterThanOrEqual(
      28,
    );
    expect(
      (mandate.point?.y ?? 0) - (manager.point?.y ?? 0),
    ).toBeGreaterThanOrEqual(28);
    expect(parking.phonePoint.y).toEqual(200);
    expect(parking.point?.y).toEqual(370);
  }
});

it('keeps the housing marker at the edge of the dwelling zone, inside the building', () => {
  for (const dwellingLotCount of [18, 0, null] as const) {
    const { items } = condominiumScene(
      { ...registered, dwellingLotCount, parkingLotCount: 26 },
      false,
    );
    const [housing, , manager, mandate] = items;
    if (!housing || !manager || !mandate) throw new Error('Missing legends');
    expect(housing.point?.x).toBeLessThan(0.5);
    expect(housing.phonePoint.x).toBeLessThan(0.5);
    expect(housing.point?.y).toBeGreaterThanOrEqual(manager.point?.y ?? 0);
    expect(housing.point?.y).toBeLessThanOrEqual(mandate.point?.y ?? 0);
    expect(housing.phonePoint.y).toBeGreaterThanOrEqual(manager.phonePoint.y);
    expect(housing.phonePoint.y).toBeLessThanOrEqual(mandate.phonePoint.y);
  }
});
