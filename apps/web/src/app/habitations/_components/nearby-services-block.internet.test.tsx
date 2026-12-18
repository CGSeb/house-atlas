import type {
  DwellingInternet,
  InternetAccess,
  NearbyServices,
} from '@house-atlas/shared';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { blockSource } from '../_lib/sheet-sources';
import {
  type NearbyServicesState,
  useNearbyServices,
} from '../_lib/use-nearby-services';
import { NearbyServicesBlock } from './nearby-services-block';

const NOTE =
  'Un débit est un maximum en réception : il dépend aussi de l’offre choisie et de l’installation. Seul un opérateur peut confirmer le raccordement d’un logement.';

const UNKNOWN =
  'L’ARCEP, l’autorité qui suit le déploiement de la fibre, ne donne pas d’information pour cette adresse. Cela ne veut pas dire que la fibre n’y est pas disponible.';

const RETRIEVED_ON = {
  arcep: '2026-12-18',
  bpe: '2026-11-19',
  education: '2026-11-20',
  tisseo: '2026-11-20',
};

const access = (
  technology: InternetAccess['technology'],
  overrides: Partial<InternetAccess> = {},
): InternetAccess => ({
  technology,
  buildingCount: 1,
  download: { min: 20, max: 100 },
  operators: ['Orange'],
  ...overrides,
});

const fibre = access('fibre', {
  download: { min: 1000, max: null },
  operators: ['Free', 'Orange', 'SFR', 'Bouygues Telecom'],
});

const none = { nearest: null, withinOneKm: 0 };

const nothingNearby: NearbyServices = {
  amenities: {
    nursery: none,
    nurserySchool: none,
    elementarySchool: none,
    middleSchool: none,
    highSchool: none,
    generalPractitioner: none,
    pharmacy: none,
    emergency: none,
    bakery: none,
    grocery: none,
    postOffice: none,
    trainStation: none,
  },
  stop: null,
  station: null,
};

function show(
  internet: DwellingInternet | null,
  state: NearbyServicesState = { status: 'loading' },
): HTMLElement {
  render(
    <NearbyServicesBlock
      internet={internet}
      state={state}
      source={blockSource(RETRIEVED_ON, 'services')}
    />,
  );
  return screen.getByRole('region', { name: 'Services' });
}

function internetGroup(block: HTMLElement): HTMLElement {
  const group = within(block).getByRole('heading', {
    level: 3,
    name: 'Internet',
  }).parentElement;
  if (group === null) throw new Error('No Internet group');
  return group;
}

const cards = (block: HTMLElement): (string | null)[] =>
  [...internetGroup(block).querySelectorAll('ul > li')].map(
    ({ textContent }) => textContent,
  );

const isBefore = (first: Node, second: Node): boolean =>
  (first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING) !==
  0;

describe('the Internet group of the Services block', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('shows the fibre everywhere, without the wireless accesses', () => {
    const block = show({
      buildingCount: 1,
      accesses: [
        fibre,
        access('fixed4g', { download: { min: 6, max: 25 } }),
        access('satellite', { operators: ['Starlink'] }),
      ],
    });

    expect(cards(block)).toEqual([
      'FibreDisponible1 Gbit/s et plusProposée par Free, Orange, SFR, Bouygues Telecom',
    ]);
    expect(within(block).queryByText('4G fixe')).toBeNull();
    expect(within(block).queryByText('Satellite')).toBeNull();
    expect(within(block).getByText(NOTE).className).toContain('text-muted');
  });

  it.each([
    [1, 2, 'Dans 1 bâtiment sur 2 recensés par l’ARCEP à cette adresse'],
    [2, 3, 'Dans 2 bâtiments sur 3 recensés par l’ARCEP à cette adresse'],
  ])(
    'says the fibre reaches %i building of %i',
    (withFibre, buildingCount, sentence) => {
      const block = show({
        buildingCount,
        accesses: [
          { ...fibre, buildingCount: withFibre },
          access('copper', { buildingCount }),
          access('satellite', { buildingCount }),
        ],
      });

      expect(cards(block)).toEqual([
        `FibreDisponible en partie${sentence}1 Gbit/s et plusProposée par Free, Orange, SFR, Bouygues Telecom`,
        'Cuivre (ADSL, VDSL)De 20 à 100 Mbit/sProposé par Orange',
      ]);
    },
  );

  it('shows the copper and the wireless accesses without fibre', () => {
    const block = show({
      buildingCount: 1,
      accesses: [
        access('copper', {
          download: { min: 2, max: 10 },
          operators: ['Orange', 'SFR'],
        }),
        access('fixed4g', {
          download: { min: 6, max: 25 },
          operators: ['Bouygues Telecom'],
        }),
        access('satellite', {
          download: { min: 100, max: 1000 },
          operators: ['Nordnet'],
        }),
      ],
    });

    expect(cards(block)).toEqual([
      'FibreNon disponibleAu 30 septembre 2026',
      'Cuivre (ADSL, VDSL)De 2 à 10 Mbit/sProposé par Orange, SFR',
      '4G fixeDe 6 à 25 Mbit/sProposée par Bouygues Telecom',
      'SatelliteDe 100 Mbit/s à 1 Gbit/sProposé par Nordnet',
    ]);
  });

  it('keeps the fibre card and the note without any access', () => {
    const block = show({ buildingCount: 1, accesses: [] });

    expect(cards(block)).toEqual(['FibreNon disponibleAu 30 septembre 2026']);
    expect(within(block).getByText(NOTE)).toBeDefined();
  });

  it('shows the cable and the copper beside the fibre, each in part when it is', () => {
    const block = show({
      buildingCount: 2,
      accesses: [
        { ...fibre, buildingCount: 2 },
        access('cable', {
          buildingCount: 2,
          download: { min: 100, max: 1000 },
          operators: ['SFR'],
        }),
        access('copper', { buildingCount: 1 }),
        access('radio', { buildingCount: 2 }),
      ],
    });

    expect(cards(block)).toEqual([
      'FibreDisponible1 Gbit/s et plusProposée par Free, Orange, SFR, Bouygues Telecom',
      'CâbleDe 100 Mbit/s à 1 Gbit/sProposé par SFR',
      'Cuivre (ADSL, VDSL)De 20 à 100 Mbit/sDans 1 bâtiment sur 2 recensés par l’ARCEP à cette adresseProposé par Orange',
    ]);
  });

  it.each([
    ['fastRadio', 'Radio à très haut débit'],
    ['radio', 'Radio à haut débit'],
  ] as const)('shows the %s access without fibre', (technology, label) => {
    const block = show({
      buildingCount: 1,
      accesses: [access(technology, { operators: ['Alsatis'] })],
    });

    expect(cards(block)).toEqual([
      'FibreNon disponibleAu 30 septembre 2026',
      `${label}De 20 à 100 Mbit/sProposée par Alsatis`,
    ]);
  });

  it.each([
    [0.512, 4, 'De 0,5 à 4 Mbit/s'],
    [2, 10, 'De 2 à 10 Mbit/s'],
    [6, 25, 'De 6 à 25 Mbit/s'],
    [20, 100, 'De 20 à 100 Mbit/s'],
    [100, 1000, 'De 100 Mbit/s à 1 Gbit/s'],
    [1000, null, '1 Gbit/s et plus'],
  ])('writes a rate from %s to %s as « %s »', (min, max, text) => {
    const block = show({
      buildingCount: 1,
      accesses: [access('copper', { download: { min, max } })],
    });

    expect(cards(block)[1]).toBe(
      `Cuivre (ADSL, VDSL)${text}Proposé par Orange`,
    );
  });

  it('leaves out the operators line when none is known', () => {
    const block = show({
      buildingCount: 1,
      accesses: [
        { ...fibre, operators: [] },
        access('copper', { operators: [] }),
      ],
    });

    expect(cards(block)).toEqual([
      'FibreDisponible1 Gbit/s et plus',
      'Cuivre (ADSL, VDSL)De 20 à 100 Mbit/s',
    ]);
  });

  it('says the ARCEP knows nothing of an unknown address, with the same source', () => {
    const block = show(null);

    const group = internetGroup(block);
    expect(group.textContent).toBe(`Internet${UNKNOWN}`);
    expect(within(group).queryByRole('list')).toBeNull();
    expect(within(block).queryByText(NOTE)).toBeNull();
    expect(block.querySelector('summary')?.textContent).toBe(
      'Sources : ARCEP, BPE (Insee), Éducation nationale, Tisséo · 18/12/2026 · détail',
    );
  });

  it('unfolds the ARCEP source first, with its own retrieval date', () => {
    const block = show({ buildingCount: 1, accesses: [fibre] });

    fireEvent.click(within(block).getByText(/^Sources : ARCEP/));
    const details = block.querySelector('details');
    expect(
      [...(details?.querySelectorAll('p') ?? [])].map(
        ({ textContent }) => textContent,
      ),
    ).toEqual([
      'Ma connexion internet (ARCEP), situation au 30 septembre 2026, données récupérées le 18/12/2026',
      'Base permanente des équipements 2025 (Insee), Annuaire de l’éducation (ministère de l’Éducation nationale), réseau Tisséo (licence ODbL), données récupérées le 20/11/2026',
    ]);
  });

  it('opens the block on the Internet group, before the distances', () => {
    const block = show(
      { buildingCount: 1, accesses: [fibre] },
      { status: 'ready', services: nothingNearby },
    );

    expect(
      within(block)
        .getAllByRole('heading', { level: 3 })
        .map(({ textContent }) => textContent)[0],
    ).toBe('Internet');
    expect(
      isBefore(
        internetGroup(block),
        within(block).getByText(
          'Distances à vol d’oiseau, le trajet réel est plus long.',
        ),
      ),
    ).toBe(true);
  });

  it('shows the group while the nearby services load, then when they fail', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(null, { status: 502 })),
    );
    function Services() {
      return (
        <NearbyServicesBlock
          internet={{ buildingCount: 1, accesses: [fibre] }}
          state={useNearbyServices('31044_0329_00018')}
          source={blockSource(RETRIEVED_ON, 'services')}
        />
      );
    }

    render(<Services />);

    const block = screen.getByRole('region', { name: 'Services' });
    const loading = within(block).getByText(
      'Chargement des services à proximité…',
    );
    expect(cards(block)).toHaveLength(1);
    expect(isBefore(internetGroup(block), loading)).toBe(true);
    const alert = await within(block).findByRole('alert');
    expect(alert.textContent).toBe(
      'Les services proches de cette adresse sont indisponibles pour le moment.',
    );
    expect(cards(block)).toHaveLength(1);
    expect(isBefore(internetGroup(block), alert)).toBe(true);
  });
});
