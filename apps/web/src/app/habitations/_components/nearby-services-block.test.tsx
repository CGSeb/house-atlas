import type { NearbyServices } from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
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

function Services() {
  return (
    <NearbyServicesBlock
      state={useNearbyServices('31044_0329_00018')}
      source={{
        title: 'Sources',
        name: 'Insee',
        date: '20/11/2026',
        details: [SOURCE],
      }}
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

    const block = screen.getByRole('region', { name: 'Services à proximité' });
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
    ).toEqual(['Éducation', 'Santé', 'Commerces et services', 'Transports']);
    const lines = within(block)
      .getAllByRole('listitem')
      .map(({ textContent }) => textContent);
    expect(lines).toEqual([
      'Crèche : la plus proche à 300 m, 2 à moins de 1 km',
      'École maternelle : Aucune école maternelle à moins de 5 km',
      'École élémentaire : Aucune école élémentaire à moins de 5 km',
      'Collège : Collège Jean Rostand (public), à 1,1 km',
      'Lycée : Aucun lycée à moins de 5 km',
      'Médecin généraliste : Aucun médecin généraliste à moins de 5 km',
      'Pharmacie : Aucune pharmacie à moins de 5 km',
      'Service d’urgences : Aucun service d’urgences à moins de 5 km',
      'Boulangerie : la plus proche à 450 m, 3 à moins de 1 km',
      'Commerce alimentaire : Aucun commerce alimentaire à moins de 5 km',
      'Bureau de poste : Aucun bureau de poste à moins de 5 km',
      'Arrêt : Arrêt Aérostiers, à 210 m : bus 51',
      'Gare : Gare Montrabé, à 4,3 km',
    ]);
    expect(
      within(block).getByText(
        'L’école la plus proche n’est pas forcément celle du secteur de l’adresse : la commune fixe la carte scolaire.',
      ),
    ).toBeDefined();
    expect(within(block).getByText(SOURCE)).toBeDefined();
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
