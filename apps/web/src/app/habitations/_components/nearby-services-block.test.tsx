import type { NearbyServices } from '@house-atlas/shared';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { stubWindowWidth } from '../../../../test/drawing-legends-fixtures';
import {
  aerostiers,
  gramont,
  none,
  nothingNearby,
  services,
} from '../../../../test/nearby-services-fixtures';
import type { BlockSource } from '../_lib/sheet-sources';
import { useNearbyServices } from '../_lib/use-nearby-services';
import { NearbyServicesBlock } from './nearby-services-block';

const SOURCE_OF_BLOCK: BlockSource = {
  title: 'Sources',
  name: 'Insee',
  date: '20/11/2026',
  details: ['Insee, données récupérées le 20/11/2026'],
};

const NO_INTERNET = null;
const resize = stubWindowWidth();

function show(ready: NearbyServices | null = services) {
  render(
    <NearbyServicesBlock
      internet={NO_INTERNET}
      state={
        ready === null
          ? { status: 'loading' }
          : { status: 'ready', services: ready }
      }
      source={SOURCE_OF_BLOCK}
    />,
  );
  return screen.getByRole('region', { name: 'Services' });
}

function showState(state: 'loading' | 'error') {
  render(
    <NearbyServicesBlock
      internet={NO_INTERNET}
      state={{ status: state }}
      source={SOURCE_OF_BLOCK}
    />,
  );
  return screen.getByRole('region', { name: 'Services' });
}

const block = () => screen.getByRole('region', { name: 'Services' });
const buttons = (): (string | null)[] =>
  [...block().querySelectorAll('button')].map(({ textContent }) => textContent);
const band = (): HTMLElement => {
  const band = document.querySelector('div.bg-foreground.text-surface-raised');
  if (band === null) throw new Error('No band');
  return band as HTMLElement;
};
const street = (name: string): HTMLElement =>
  within(block()).getByRole('group', { name });

describe('NearbyServicesBlock', () => {
  it('draws the four streets in order, with short names and the nearest service chosen', () => {
    show();

    expect(buttons()).toEqual([
      'Arrêt 210 m',
      'Gare 4,3 km',
      'Crèche 300 m',
      'Collège 1,1 km',
      'Boulangerie 450 m',
      'Internet Non renseigné',
    ]);
    expect(band().textContent).toContain('Arrêt Aérostiers 210 m');
    expect(band().textContent).toContain('Bus 51');
    fireEvent.click(
      within(street('Éducation')).getByRole('button', { name: /Collège/ }),
    );
    expect(band().textContent).toContain('Collège Jean Rostand 1,1 km');
    expect(band().textContent).toContain('Public.');
    expect(band().textContent).toContain('Aucun collège à moins de 1 km.');
  });

  it('writes a distance of more than 1 km as plain text', () => {
    show();

    expect(within(block()).getByText('4,3 km').className).not.toContain(
      'text-muted',
    );
  });

  it('shows the station apart from the stop, with its metro and tram lines only', () => {
    show({ ...services, station: gramont });

    expect(buttons()).toContain('Station 1,4 km');
    fireEvent.click(
      within(street('Transports')).getByRole('button', { name: /Station/ }),
    );
    expect(band().textContent).toContain('Station Balma-Gramont');
    expect(band().textContent).toContain('Métro A');
    expect(band().textContent).not.toContain('Bus');
  });

  it('hides the station when it is the same stop as the arrêt', () => {
    show();

    expect(buttons()).not.toContain('Station 210 m');
  });

  it('shows the type alone when the source gives no name', () => {
    const nameless = (distance: number) => ({
      nearest: { distance, name: null, sector: null },
      withinOneKm: 0,
    });
    show({
      ...services,
      amenities: {
        ...services.amenities,
        middleSchool: nameless(1100),
        trainStation: nameless(4300),
      },
    });

    fireEvent.click(
      within(street('Éducation')).getByRole('button', { name: /Collège/ }),
    );
    expect(band().textContent).toContain('Collège');
    fireEvent.click(
      within(street('Transports')).getByRole('button', { name: /Gare/ }),
    );
    expect(band().textContent).toContain('Gare');
  });

  it('ends each street with the sentence of every service it does not find', () => {
    show({
      ...services,
      stop: null,
      station: null,
      amenities: { ...services.amenities, trainStation: none },
    });

    expect(
      within(street('Transports')).getByText(
        'Aucun arrêt Tisséo à moins de 5 km',
      ),
    ).toBeDefined();
    expect(
      within(street('Transports')).getByText(
        'Aucune station de métro ou de tram à moins de 5 km',
      ),
    ).toBeDefined();
    expect(
      within(street('Transports')).getByText('Aucune gare à moins de 5 km'),
    ).toBeDefined();
    expect(
      within(street('Éducation')).getByText(
        'Aucune école maternelle à moins de 5 km',
      ),
    ).toBeDefined();
    expect(
      within(street('Éducation')).getByText('Aucun lycée à moins de 5 km'),
    ).toBeDefined();
    expect(
      within(street('Santé')).getByText('Aucune pharmacie à moins de 5 km'),
    ).toBeDefined();
    expect(
      within(street('Commerces et services')).getByText(
        'Aucun bureau de poste à moins de 5 km',
      ),
    ).toBeDefined();
  });

  it('keeps only the cable when nothing is found at all', () => {
    show(nothingNearby);

    expect(buttons()).toEqual(['Internet Non renseigné']);
    expect(
      within(block()).getByText('Aucun arrêt Tisséo à moins de 5 km'),
    ).toBeDefined();
    expect(
      within(block()).getByText('Aucune pharmacie à moins de 5 km'),
    ).toBeDefined();
  });

  it('chooses Internet while the services load, then the nearest service', () => {
    const { rerender } = render(
      <NearbyServicesBlock
        internet={NO_INTERNET}
        state={{ status: 'loading' }}
        source={SOURCE_OF_BLOCK}
      />,
    );

    expect(band().textContent).toContain('Internet Non renseigné');
    rerender(
      <NearbyServicesBlock
        internet={NO_INTERNET}
        state={{ status: 'ready', services }}
        source={SOURCE_OF_BLOCK}
      />,
    );
    expect(band().textContent).toContain('Arrêt Aérostiers 210 m');
    fireEvent.click(
      within(street('Commerces et services')).getByRole('button', {
        name: /Boulangerie/,
      }),
    );
    rerender(
      <NearbyServicesBlock
        internet={NO_INTERNET}
        state={{
          status: 'ready',
          services: { ...services, stop: { ...aerostiers, distance: 50 } },
        }}
        source={SOURCE_OF_BLOCK}
      />,
    );
    expect(band().textContent).toContain('Boulangerie 450 m');
  });

  it('keeps the cable and says the services are unavailable when they fail', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(null, { status: 502 })),
    );
    function Services() {
      return (
        <NearbyServicesBlock
          internet={NO_INTERNET}
          state={useNearbyServices('31044_0329_00018')}
          source={SOURCE_OF_BLOCK}
        />
      );
    }

    render(<Services />);

    expect(
      within(block()).getByText('Chargement des services à proximité…'),
    ).toBeDefined();
    const alert = await within(block()).findByRole('alert');
    expect(alert.textContent).toBe(
      'Les services proches de cette adresse sont indisponibles pour le moment.',
    );
    expect(buttons()).toEqual(['Internet Non renseigné']);
  });

  it('shows the loading message and no column at all while the services load', () => {
    const loading = showState('loading');

    expect(
      within(loading).getByText('Chargement des services à proximité…'),
    ).toBeDefined();
    expect(within(loading).queryByText('Les distances')).toBeNull();
    expect(within(loading).queryByText('L’école')).toBeNull();
    expect(within(loading).queryByText('La connexion')).toBeNull();
  });

  it('adds the distances and school columns once the services load', () => {
    const ready = show();

    expect(
      within(ready).getByRole('heading', { name: 'Les distances' }),
    ).toBeDefined();
    expect(
      within(ready).getByText(
        'Elles sont à vol d’oiseau : le trajet réel est plus long.',
      ),
    ).toBeDefined();
    expect(
      within(ready).getByRole('heading', { name: 'L’école' }),
    ).toBeDefined();
    expect(
      within(ready).getByText(
        'L’école la plus proche n’est pas forcément celle du secteur de l’adresse : la commune fixe la carte scolaire.',
      ),
    ).toBeDefined();
  });

  it('lists the legends in reading order on a phone, without a band', () => {
    resize(false);
    show();

    expect(buttons()).toEqual([
      'Internet Non renseigné',
      'Arrêt Aérostiers Transports 210 m',
      'Crèche Éducation 300 m',
      'Boulangerie Commerces et services 450 m',
      'Collège Jean Rostand Éducation 1,1 km',
      'Gare Montrabé Transports 4,3 km',
    ]);
    expect(document.querySelector('.bg-foreground')).toBeNull();
  });
});
