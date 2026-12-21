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
import { stubWindowWidth } from '../../../../test/drawing-legends-fixtures';
import { blockSource } from '../_lib/sheet-sources';
import type { NearbyServicesState } from '../_lib/use-nearby-services';
import { useNearbyServices } from '../_lib/use-nearby-services';
import { NearbyServicesBlock } from './nearby-services-block';

const RETRIEVED_ON = {
  arcep: '2026-12-18',
  bpe: '2026-11-19',
  education: '2026-11-20',
  tisseo: '2026-11-20',
};

const NOTE =
  'Un débit est un maximum en réception : il dépend aussi de l’offre choisie et de l’installation. Seul un opérateur peut confirmer le raccordement d’un logement.';

const UNKNOWN =
  'L’ARCEP, l’autorité qui suit le déploiement de la fibre, ne donne pas d’information pour cette adresse. Cela ne veut pas dire que la fibre n’y est pas disponible.';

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

const resize = stubWindowWidth();

function show(
  internet: DwellingInternet | null,
  state: NearbyServicesState = { status: 'ready', services: nothingNearby },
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

const band = (): HTMLElement => {
  const band = document.querySelector('div.bg-foreground.text-surface-raised');
  if (band === null) throw new Error('No band');
  return band as HTMLElement;
};

describe('NearbyServicesBlock internet', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('says the fibre is available everywhere, with the rate and the operators', () => {
    const block = show({ buildingCount: 2, accesses: [fibre] });

    expect(band().textContent).toContain('Internet Fibre disponible');
    expect(band().textContent).toContain('1 Gbit/s et plus');
    expect(band().textContent).toContain(
      'Proposée par Free, Orange, SFR, Bouygues Telecom',
    );
    expect(block.querySelector('.border-solid')).toBeTruthy();
    expect(block.querySelector('.border-dashed')).toBeNull();
    expect(
      within(block).getByRole('heading', { name: 'La connexion' }),
    ).toBeTruthy();
    expect(within(block).getByText(NOTE)).toBeTruthy();
    expect(within(block).queryByText('Les autres accès à internet')).toBeNull();
  });

  it('says the fibre reaches only part of the buildings, before the rate', () => {
    const block = show({
      buildingCount: 2,
      accesses: [{ ...fibre, buildingCount: 1 }],
    });

    expect(band().textContent).toContain('Fibre disponible en partie');
    expect(band().textContent).toContain(
      'Dans 1 bâtiment sur 2 recensés par l’ARCEP à cette adresse',
    );
    expect(
      (band().textContent ?? '').indexOf('Dans 1 bâtiment') <
        (band().textContent ?? '').indexOf('1 Gbit/s'),
    ).toBe(true);
    expect(block.querySelector('.border-solid')).toBeTruthy();
  });

  it('says the fibre is not available and gives the ARCEP date', () => {
    const block = show({ buildingCount: 2, accesses: [access('copper')] });

    expect(band().textContent).toContain('Fibre non disponible');
    expect(band().textContent).toContain('Au 30 septembre 2026');
    expect(block.querySelector('.border-dashed')).toBeTruthy();
    expect(block.querySelector('.border-solid')).toBeNull();
  });

  it('says the ARCEP knows nothing of an unknown address, without a connexion column', () => {
    const block = show(null);

    expect(band().textContent).toContain('Non renseigné');
    expect(band().textContent).toContain(UNKNOWN);
    expect(
      within(block).queryByRole('heading', { name: 'La connexion' }),
    ).toBeNull();
    expect(within(block).queryByText(NOTE)).toBeNull();
    expect(block.querySelector('summary')?.textContent).toBe(
      'Sources : ARCEP, BPE (Insee), Éducation nationale, Tisséo · 18/12/2026 · détail',
    );
  });

  it('lists the cable and the copper beside the fibre, each in part when it is', () => {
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

    expect(
      within(block).getByRole('heading', {
        name: 'Les autres accès à internet',
      }),
    ).toBeTruthy();
    expect(within(block).getByText('Câble')).toBeTruthy();
    expect(within(block).getByText('De 100 Mbit/s à 1 Gbit/s')).toBeTruthy();
    expect(within(block).getByText('Proposé par SFR')).toBeTruthy();
    expect(within(block).getByText('Cuivre (ADSL, VDSL)')).toBeTruthy();
    expect(
      within(block).getByText(
        'Dans 1 bâtiment sur 2 recensés par l’ARCEP à cette adresse',
      ),
    ).toBeTruthy();
    expect(within(block).queryByText('Radio à haut débit')).toBeNull();
  });

  it.each([
    ['fastRadio', 'Radio à très haut débit'],
    ['radio', 'Radio à haut débit'],
  ] as const)('shows the %s access without fibre', (technology, label) => {
    const block = show({
      buildingCount: 1,
      accesses: [access(technology, { operators: ['Alsatis'] })],
    });

    expect(band().textContent).toContain('Fibre non disponible');
    expect(within(block).getByText(label)).toBeTruthy();
    expect(within(block).getByText('Proposée par Alsatis')).toBeTruthy();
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

    expect(within(block).getByText(text)).toBeTruthy();
  });

  it('leaves out the operators line when none is known', () => {
    const block = show({
      buildingCount: 1,
      accesses: [
        { ...fibre, operators: [] },
        access('copper', { operators: [] }),
      ],
    });

    expect(band().textContent).toContain('1 Gbit/s et plus');
    expect(within(block).queryByText(/Proposé/)).toBeNull();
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

  it('keeps the cable while the services load, then when they fail', async () => {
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
    expect(
      within(block).getByText('Chargement des services à proximité…'),
    ).toBeTruthy();
    expect(band().textContent).toContain('Fibre disponible');
    const alert = await within(block).findByRole('alert');
    expect(alert.textContent).toBe(
      'Les services proches de cette adresse sont indisponibles pour le moment.',
    );
    expect(band().textContent).toContain('Fibre disponible');
  });

  it('puts the cable first in the phone list', () => {
    resize(false);

    show({ buildingCount: 1, accesses: [fibre] });

    expect(
      [...screen.getAllByRole('button')].map(({ textContent }) => textContent),
    ).toEqual(['Internet Fibre disponible']);
  });
});
