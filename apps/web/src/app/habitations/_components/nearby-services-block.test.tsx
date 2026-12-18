import type { NearbyServices } from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BlockSource } from '../_lib/sheet-sources';
import { useNearbyServices } from '../_lib/use-nearby-services';
import { NearbyServicesBlock } from './nearby-services-block';

const none = { nearest: null, withinOneKm: 0 };
const unnamed = (distance: number, withinOneKm = 0) => ({
  nearest: { distance, name: null, sector: null },
  withinOneKm,
});

const aerostiers = {
  id: 'stop_area:SA_13',
  name: 'Aérostiers',
  distance: 210,
  lines: [{ mode: 'bus' as const, name: '51' }],
};

const services: NearbyServices = {
  amenities: {
    nursery: unnamed(300, 2),
    nurserySchool: none,
    elementarySchool: none,
    middleSchool: {
      nearest: {
        distance: 1100,
        name: 'Collège Jean Rostand',
        sector: 'public',
      },
      withinOneKm: 0,
    },
    highSchool: none,
    generalPractitioner: none,
    pharmacy: none,
    emergency: none,
    bakery: unnamed(450, 3),
    grocery: none,
    postOffice: none,
    trainStation: {
      nearest: { distance: 4300, name: 'Montrabé', sector: null },
      withinOneKm: 0,
    },
  },
  stop: aerostiers,
  station: aerostiers,
};

const answering = (response: Response) => {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

const SOURCE = 'Insee, données récupérées le 20/11/2026';

const SOURCE_OF_BLOCK: BlockSource = {
  title: 'Sources',
  name: 'Insee',
  date: '20/11/2026',
  details: [SOURCE],
};

function showReady(ready: NearbyServices) {
  render(
    <NearbyServicesBlock
      internet={null}
      state={{ status: 'ready', services: ready }}
      source={SOURCE_OF_BLOCK}
    />,
  );
  return screen.getByRole('region', { name: 'Services' });
}

function card(block: HTMLElement, label: string): HTMLElement {
  const item = within(block).getByText(label).closest('li');
  if (item === null) throw new Error(`No card ${label}`);
  return item;
}

const cardTexts = (group: HTMLElement): (string | null)[] =>
  [...group.querySelectorAll(':scope > ul > li')].map(
    ({ textContent }) => textContent,
  );

const groupOf = (block: HTMLElement, title: string): HTMLElement => {
  const group = within(block).getByRole('heading', {
    name: title,
  }).parentElement;
  if (group === null) throw new Error(`No group ${title}`);
  return group;
};

const pills = (item: HTMLElement): (string | null)[] =>
  [...item.querySelectorAll('ul li')].map(({ textContent }) => textContent);

const gramont = {
  id: 'stop_area:SA_1068',
  name: 'Balma-Gramont',
  distance: 1404,
  lines: [
    { mode: 'metro' as const, name: 'A' },
    { mode: 'bus' as const, name: '20' },
  ],
};

function Services() {
  return (
    <NearbyServicesBlock
      internet={null}
      state={useNearbyServices('31044_0329_00018')}
      source={SOURCE_OF_BLOCK}
    />
  );
}

describe('NearbyServicesBlock', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('shows the four groups of services, in order, with their notes and sources', async () => {
    const fetchMock = answering(Response.json(services));

    render(<Services />);

    const block = screen.getByRole('region', { name: 'Services' });
    expect(
      within(block).getByText('Chargement des services à proximité…'),
    ).toBeDefined();
    await within(block).findByText(
      'Distances à vol d’oiseau, le trajet réel est plus long.',
    );
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      '/dwellings/31044_0329_00018/services',
    );
    expect(
      within(block)
        .getAllByRole('heading', { level: 3 })
        .map(({ textContent }) => textContent),
    ).toEqual([
      'Internet',
      'Transports',
      'Éducation',
      'Santé',
      'Commerces et services',
    ]);
    expect(cardTexts(groupOf(block, 'Transports'))).toEqual([
      'Arrêt210 mAérostiersBus 51',
      'Gare4,3 kmMontrabé',
    ]);
    expect(cardTexts(groupOf(block, 'Éducation'))).toEqual([
      'Crèche300 m2 à moins de 1 km',
      'École maternelleAucune école maternelle à moins de 5 km',
      'École élémentaireAucune école élémentaire à moins de 5 km',
      'Collège1,1 kmCollège Jean Rostand (public)',
      'LycéeAucun lycée à moins de 5 km',
    ]);
    expect(cardTexts(groupOf(block, 'Santé'))).toEqual([
      'Médecin généralisteAucun médecin généraliste à moins de 5 km',
      'PharmacieAucune pharmacie à moins de 5 km',
      'Service d’urgencesAucun service d’urgences à moins de 5 km',
    ]);
    expect(cardTexts(groupOf(block, 'Commerces et services'))).toEqual([
      'Boulangerie450 m3 à moins de 1 km',
      'Commerce alimentaireAucun commerce alimentaire à moins de 5 km',
      'Bureau de posteAucun bureau de poste à moins de 5 km',
    ]);
    expect(
      within(block).getByText(
        'L’école la plus proche n’est pas forcément celle du secteur de l’adresse : la commune fixe la carte scolaire.',
      ),
    ).toBeDefined();
    expect(within(block).getByText(SOURCE)).toBeDefined();
  });

  it('writes a distance of more than 1 km as secondary text', () => {
    const block = showReady(services);

    expect(
      within(card(block, 'Collège')).getByText('1,1 km').className,
    ).toContain('text-muted');
    expect(within(card(block, 'Gare')).getByText('4,3 km').className).toContain(
      'text-muted',
    );
    expect(
      within(card(block, 'Crèche')).getByText('300 m').className,
    ).not.toContain('text-muted');
  });

  it('shows the station apart from the stop, with its metro and tram lines only', () => {
    const block = showReady({ ...services, station: gramont });

    expect(cardTexts(groupOf(block, 'Transports'))).toEqual([
      'Arrêt210 mAérostiersBus 51',
      'Station de métro ou de tram1,4 kmBalma-GramontMétro A',
      'Gare4,3 kmMontrabé',
    ]);
    expect(pills(card(block, 'Station de métro ou de tram'))).toEqual([
      'Métro A',
    ]);
  });

  it('names each line by its mode and its name', () => {
    const block = showReady({
      ...services,
      stop: {
        ...aerostiers,
        lines: [
          { mode: 'metro', name: 'A' },
          { mode: 'tram', name: 'T1' },
          { mode: 'cableCar', name: 'TELEO' },
          { mode: 'bus', name: '72' },
        ],
      },
    });

    expect(pills(card(block, 'Arrêt'))).toEqual([
      'Métro A',
      'Tram T1',
      'Téléphérique TELEO',
      'Bus 72',
    ]);
  });

  it('says a missing stop, station and train station in their own words', () => {
    const block = showReady({
      ...services,
      stop: null,
      station: null,
      amenities: { ...services.amenities, trainStation: none },
    });

    expect(cardTexts(groupOf(block, 'Transports'))).toEqual([
      'ArrêtAucun arrêt Tisséo à moins de 5 km',
      'Station de métro ou de tramAucune station de métro ou de tram à moins de 5 km',
      'GareAucune gare à moins de 5 km',
    ]);
  });

  it('says the services are unavailable when they do not answer', async () => {
    answering(new Response(null, { status: 502 }));

    render(<Services />);

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Les services proches de cette adresse sont indisponibles pour le moment.',
    );
    expect(
      screen.queryByText('Chargement des services à proximité…'),
    ).toBeNull();
  });
});
