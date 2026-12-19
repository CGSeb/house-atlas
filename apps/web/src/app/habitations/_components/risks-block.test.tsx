import type { AddressRisks } from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useAddressRisks } from '../_lib/use-address-risks';
import { RisksBlock } from './risks-block';

const address = {
  id: '31044_0329_00018',
  label: '18 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.49534,
  latitude: 43.61425,
};

const balma: AddressRisks = {
  communeCode: '31044',
  clayExposure: 'high',
  seismicZone: 1,
  radonClass: 2,
  naturalRisks: [
    {
      code: '11',
      label: 'Inondation',
      subtypes: [
        "Par une crue à débordement lent de cours d'eau",
        'Par remontées de nappes naturelles',
      ],
    },
    { code: '12', label: 'Mouvement de terrain', subtypes: [] },
  ],
  technologicalRisks: [
    { code: '23', label: 'Rupture de barrage', subtypes: [] },
  ],
  preventionPlans: [
    {
      name: 'PPR Hers-Mort aval',
      risks: ['Inondation'],
      state: 'inForce',
      approvedOn: '2007-11-09',
    },
    {
      name: 'PPR Sécheresse',
      risks: ['Mouvement de terrain', 'Inondation'],
      state: 'inForce',
      approvedOn: null,
    },
    {
      name: 'PPRT Dépôt',
      risks: [],
      state: 'inPreparation',
      approvedOn: null,
    },
  ],
  disasters: [
    { label: 'Sécheresse', orders: 13, latestPublishedOn: '2023-06-10' },
    { label: 'Tempête', orders: 1, latestPublishedOn: '1982-12-02' },
  ],
};

const empty: AddressRisks = {
  communeCode: '31411',
  clayExposure: null,
  seismicZone: null,
  radonClass: null,
  naturalRisks: [],
  technologicalRisks: [],
  preventionPlans: [],
  disasters: [],
};

const SOURCE =
  'Géorisques (BRGM, ministère de la Transition écologique), données récupérées le 20/11/2026';

function Risks() {
  return (
    <RisksBlock
      address={address}
      source={{
        title: 'Source',
        name: 'Géorisques',
        date: '20/11/2026',
        details: [SOURCE],
      }}
      state={useAddressRisks(address.id)}
    />
  );
}

function answering(response: Response) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

async function show(risks: AddressRisks) {
  answering(Response.json(risks));
  render(<Risks />);
  const block = screen.getByRole('region', { name: 'Risques' });
  await within(block).findByText(DISCLAIMER);
  return block;
}

const DISCLAIMER =
  'Ces informations ne remplacent pas l’état des risques obligatoire lors d’une vente ou d’une location.';

const items = (list: HTMLElement): (string | null)[] =>
  within(list)
    .getAllByRole('listitem')
    .map(({ textContent }) => textContent);

function card(block: HTMLElement, label: string): HTMLElement {
  const item = within(block).getByText(label).closest('li');
  if (item === null) throw new Error(`No card ${label}`);
  return item;
}

const cardValue = (block: HTMLElement, label: string): string | null =>
  within(card(block, label)).getByText(label).nextElementSibling?.textContent ??
  null;

const CLAY = 'Argiles, à l’adresse';
const SEISMIC = 'Sismicité de la commune';
const RADON = 'Potentiel radon de la commune';

describe('RisksBlock', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('reads the risks of the address, behind a loading message', async () => {
    const fetchMock = answering(Response.json(balma));

    render(<Risks />);

    expect(screen.getByText('Chargement des risques…')).toBeDefined();
    expect(await screen.findByText(DISCLAIMER)).toBeDefined();
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      '/habitations/31044_0329_00018/risks',
    );
  });

  it('shows its parts in order', async () => {
    const block = await show(balma);

    expect(
      within(block)
        .getAllByRole('heading', { level: 3 })
        .map(({ textContent }) => textContent),
    ).toEqual([
      'Risques recensés pour la commune',
      'Plans de prévention de la commune',
      'Catastrophes naturelles de la commune',
    ]);
    expect(
      within(block)
        .getAllByRole('heading', { level: 4 })
        .map(({ textContent }) => textContent),
    ).toEqual(['Risques naturels', 'Risques technologiques']);
    const [cards] = within(block).getAllByRole('list');
    expect(
      within(cards ?? block)
        .getAllByRole('listitem')
        .map((item) => item.firstElementChild?.children[1]?.textContent),
    ).toEqual([CLAY, SEISMIC, RADON]);
  });

  it('folds the plans and the disasters under their count', async () => {
    const block = await show(balma);
    const summary = within(block).getByText(
      'Plans de prévention et catastrophes naturelles (3 plans, 14 arrêtés)',
    );
    const folded = summary.closest('details');

    expect(folded?.open).toBe(false);
    expect(summary.className).toContain('text-foreground');
    expect(
      within(folded ?? block)
        .getAllByRole('heading', { level: 3 })
        .map(({ textContent }) => textContent),
    ).toEqual([
      'Plans de prévention de la commune',
      'Catastrophes naturelles de la commune',
    ]);
  });

  it('says each value with its scale and what it means', async () => {
    const block = await show(balma);

    expect(cardValue(block, CLAY)).toBe('Exposition forte');
    expect(cardValue(block, SEISMIC)).toBe('Zone 1 – très faible');
    expect(cardValue(block, RADON)).toBe(
      '2 – faible, avec des facteurs qui peuvent faciliter son arrivée dans les bâtiments',
    );
    for (const text of [
      'Un sol argileux gonfle quand il est humide et se rétracte quand il sèche, ce qui peut fissurer les maisons.',
      'La France est découpée en 5 zones de sismicité, qui fixent les règles de construction parasismique.',
      'Le radon est un gaz radioactif naturel qui sort du sol et peut s’accumuler dans les bâtiments.',
      'Un plan de prévention des risques (PPR) délimite les zones exposées et y fixe des règles de construction.',
      'Un arrêté de catastrophe naturelle reconnaît qu’un événement a causé des dégâts exceptionnels dans la commune ; il permet aux sinistrés d’être indemnisés par leur assurance.',
      SOURCE,
    ]) {
      expect(within(block).getByText(text)).toBeDefined();
    }
  });

  it.each([
    [1, 'très faible'],
    [2, 'faible'],
    [3, 'modérée'],
    [4, 'moyenne'],
    [5, 'forte'],
  ])('names seismic zone %i', async (seismicZone, name) => {
    const block = await show({ ...balma, seismicZone });

    expect(cardValue(block, SEISMIC)).toBe(`Zone ${seismicZone} – ${name}`);
  });

  it.each([
    [1, 'faible'],
    [
      2,
      'faible, avec des facteurs qui peuvent faciliter son arrivée dans les bâtiments',
    ],
    [3, 'significatif'],
  ])('names radon class %i', async (radonClass, name) => {
    const block = await show({ ...balma, radonClass });

    expect(cardValue(block, RADON)).toBe(`${radonClass} – ${name}`);
  });

  it('lists the risks, plans and disasters of the commune', async () => {
    const block = await show(balma);
    const [, natural, technological, plans, disasters] =
      within(block).getAllByRole('list');

    expect(natural && items(natural)).toEqual([
      'Inondation : par une crue à débordement lent de cours d’eau, par remontées de nappes naturelles',
      'Mouvement de terrain',
    ]);
    expect(technological && items(technological)).toEqual([
      'Rupture de barrage',
    ]);
    expect(plans && items(plans)).toEqual([
      'PPR Hers-Mort aval – Inondation – approuvé le 09/11/2007',
      'PPR Sécheresse – Mouvement de terrain, Inondation – en vigueur',
      'PPRT Dépôt – en cours d’élaboration',
    ]);
    expect(disasters && items(disasters)).toEqual([
      'Sécheresse : 13 arrêtés, le dernier publié le 10/06/2023',
      'Tempête : 1 arrêté, publié le 02/12/1982',
    ]);
  });

  it('opens the Géorisques report of the address in a new tab', async () => {
    const block = await show(balma);
    const link = within(block).getByRole('link', {
      name: 'Voir le rapport Géorisques de cette adresse (nouvel onglet)',
    });

    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.className).toBe('text-foreground underline');
    const url = new URL(link.getAttribute('href') ?? '');
    expect(`${url.origin}${url.pathname}`).toBe(
      'https://www.georisques.gouv.fr/mes-risques/connaitre-les-risques-pres-de-chez-moi/rapport2',
    );
    expect(Object.fromEntries(url.searchParams)).toEqual({
      typeForm: 'adresse',
      codeInsee: '31044',
      lon: '1.49534',
      lat: '43.61425',
      adresse: '18 Rue Floréal, 31130 Balma',
    });
  });

  it('says what is missing', async () => {
    const block = await show(empty);

    expect(cardValue(block, CLAY)).toBe(
      'Aucune zone d’exposition cartographiée à l’adresse',
    );
    expect(cardValue(block, SEISMIC)).toBe('Zone de sismicité non renseignée');
    expect(cardValue(block, RADON)).toBe('Potentiel radon non renseigné');
    expect(
      within(block).getByText(
        'Plans de prévention et catastrophes naturelles (0 plan, 0 arrêté)',
      ),
    ).toBeDefined();
    for (const text of [
      'Aucun risque naturel recensé pour la commune',
      'Aucun risque technologique recensé pour la commune',
      'Aucun plan de prévention des risques pour la commune',
      'Aucun arrêté de catastrophe naturelle publié pour la commune',
    ]) {
      expect(within(block).getByText(text)).toBeDefined();
    }
    expect(within(block).getAllByRole('list')).toHaveLength(1);
  });

  it.each([
    ['medium', 'moyenne'],
    ['low', 'faible'],
  ] as const)('names a %s clay exposure', async (clayExposure, label) => {
    const block = await show({ ...balma, clayExposure });

    expect(cardValue(block, CLAY)).toBe(`Exposition ${label}`);
  });

  it.each([
    ['a failing answer', new Response(null, { status: 502 })],
    ['an answer that breaks the contract', Response.json({ communeCode: 1 })],
  ])('says when the risks cannot be read, with %s', async (_, response) => {
    answering(response);

    render(<Risks />);
    const block = screen.getByRole('region', { name: 'Risques' });

    expect(
      await within(block).findByText(
        'Les risques de cette adresse sont indisponibles pour le moment.',
      ),
    ).toBeDefined();
    expect(within(block).queryByRole('link')).toBeNull();
    expect(within(block).getByText(SOURCE)).toBeDefined();
  });
});
