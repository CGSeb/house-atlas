import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  pechbusqueCommune,
  pechbusqueCommuneWithoutRents,
} from '../../test/commune-fixtures';
import { pathOf } from '../../test/neighbourhood-fixtures';
import {
  balmaLabel,
  clickBalma,
  clickOn,
  communePanel,
  neighbourhoodPanel,
  stubMapApi,
  urlParam,
} from '../../test/commune-map';
import { restoreCanvas, stubCanvas } from '../../test/canvas-fake';
import { emit, fake, resetFake } from '../../test/maplibre-fake';
import { FranceMap } from './france-map';

vi.mock('maplibre-gl', () => import('../../test/maplibre-fake'));

const sheet = () => within(communePanel() ?? document.body);

describe('FranceMap communes', () => {
  afterEach(() => {
    cleanup();
    restoreCanvas();
    resetFake();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('draws the commune outlines and labels from their tiles, from zoom 8 up to zoom 14', () => {
    render(<FranceMap />);
    emit('load');
    const origin = window.location.origin;
    expect(fake.sources).toContainEqual({
      id: 'communes',
      source: {
        type: 'vector',
        tiles: [`${origin}/tiles/commune_map/{z}/{x}/{y}`],
        minzoom: 8,
        maxzoom: 13,
      },
    });
    expect(fake.sources).toContainEqual({
      id: 'commune-labels',
      source: {
        type: 'vector',
        tiles: [`${origin}/tiles/commune_label_map/{z}/{x}/{y}`],
        minzoom: 8,
        maxzoom: 13,
      },
    });
    expect(fake.layers.slice(-2)).toEqual([
      'communes-selected',
      'communes-labels',
    ]);
    expect(fake.layerLayouts.get('communes-labels')).toEqual({
      'icon-image': [
        'case',
        ['==', ['get', 'code'], ''],
        ['concat', 'commune-pill:1:', ['get', 'name']],
        ['concat', 'commune-pill:0:', ['get', 'name']],
      ],
    });
  });

  it('draws the pill of a label when the map asks for its image', () => {
    stubCanvas();
    render(<FranceMap />);
    emit('load');
    fake.imageResolver?.('commune-pill:1:Balma');
    fake.imageResolver?.('commune-pill:1:Balma');
    fake.imageResolver?.('village-15');
    expect([...fake.images.keys()]).toEqual(['commune-pill:1:Balma']);
    expect(fake.images.get('commune-pill:1:Balma')).toEqual({
      image: { width: 56, height: 24 },
      options: { pixelRatio: 1 },
    });
  });

  it('turns the cursor into a hand over a commune label', () => {
    render(<FranceMap />);
    emit('load');
    fake.features.push(balmaLabel);
    emit('mousemove');
    expect(fake.canvas.style.cursor).toBe('pointer');
    fake.features.length = 0;
    emit('mousemove');
    expect(fake.canvas.style.cursor).toBe('');
  });

  it('selects the clicked commune rather than the neighbourhood under its label, without moving the map', async () => {
    const fetchMock = stubMapApi();
    render(<FranceMap />);
    await clickBalma();

    expect(
      await sheet().findByText('Commune · code Insee 31044'),
    ).toBeDefined();
    expect(neighbourhoodPanel()).toBeNull();
    expect(fetchMock).toHaveBeenCalledWith(
      '/communes/31044/figures',
      expect.anything(),
    );
    expect(
      fetchMock.mock.calls.some(([path]) =>
        pathOf(path).startsWith('/neighbourhoods/'),
      ),
    ).toBe(false);
    expect(urlParam('commune')).toBe('31044');
    expect(urlParam('quartier')).toBeNull();
    expect(fake.filters.at(-1)).toEqual({
      id: 'communes-selected',
      filter: ['==', ['get', 'code'], '31044'],
    });
    expect(fake.layouts.at(-1)).toMatchObject({
      id: 'communes-labels',
      name: 'icon-image',
      value: [
        'case',
        ['==', ['get', 'code'], '31044'],
        expect.anything(),
        expect.anything(),
      ],
    });
    expect(fake.jumps).toEqual([]);
    expect(fake.fits).toEqual([]);
  });

  it('gives its figures, its neighbourhoods, its energy labels and a link to its page', async () => {
    stubMapApi();
    render(<FranceMap />);
    await clickBalma();
    const figures = await sheet().findByText('3 980');
    expect(figures).toBeDefined();
    expect(sheet().getByText('3 450')).toBeDefined();
    expect(sheet().getByText('Loyer appartement')).toBeDefined();
    expect(sheet().getByText('6 315')).toBeDefined();
    expect(sheet().getByText('8 quartiers')).toBeDefined();
    expect(sheet().getByRole('figure').textContent).toContain(
      'Étiquettes énergie sur 3\u202f205 DPE',
    );
    expect(
      sheet().getByRole('link', { name: 'Ouvrir la fiche de la commune' }),
    ).toHaveProperty('href', 'http://localhost:3000/communes/31044');
  });

  it('says when a commune is not split and has too few sales or no rent estimate', async () => {
    stubMapApi(undefined, pechbusqueCommuneWithoutRents);
    render(<FranceMap />);
    emit('load');
    clickOn({ properties: { code: '31411', name: 'Pechbusque' } });
    expect(await sheet().findByText('Non découpée en quartiers')).toBeDefined();
    expect(await sheet().findByText('Données insuffisantes')).toBeDefined();
    expect(await sheet().findByText('Aucune estimation')).toBeDefined();
    expect(sheet().getByRole('figure').textContent).toContain(
      'Étiquettes énergie sur 86 DPE',
    );
  });

  it.each([
    [
      { diagnoses: 0, counts: [] },
      'Aucun DPE publié dans cette commune : sa performance énergétique et l’âge de ses logements sont inconnus.',
    ],
    [
      pechbusqueCommune.constructionPeriods,
      'Aucun DPE de cette commune n’indique d’étiquette énergie.',
    ],
  ])(
    'speaks of the commune when its diagnoses give no energy label',
    async (constructionPeriods, message) => {
      stubMapApi(() => ({
        ...pechbusqueCommune,
        energyLabels: { diagnoses: 0, counts: [] },
        constructionPeriods,
      }));
      render(<FranceMap />);
      emit('load');
      clickOn({ properties: { code: '31411', name: 'Pechbusque' } });
      expect(await screen.findByText(message)).toBeDefined();
    },
  );

  it('reopens the commune of the URL', async () => {
    window.history.replaceState(null, '', '/?commune=31044#11/43.6/1.5');
    stubMapApi();
    render(<FranceMap />);
    expect(screen.getByText('Chargement de la commune…')).toBeDefined();
    expect(await screen.findByRole('heading', { name: 'Balma' })).toBeDefined();
    emit('load');
    expect(fake.layerFilters.get('communes-selected')).toEqual([
      '==',
      ['get', 'code'],
      '31044',
    ]);
  });

  it('keeps the neighbourhood when the URL names a neighbourhood and a commune', async () => {
    window.history.replaceState(null, '', '/?commune=31044&quartier=310440102');
    const fetchMock = stubMapApi();
    render(<FranceMap />);
    expect(
      await screen.findByRole('heading', { name: 'La Plaine' }),
    ).toBeDefined();
    expect(communePanel()).toBeNull();
    expect(urlParam('commune')).toBeNull();
    expect(urlParam('quartier')).toBe('310440102');
    expect(
      fetchMock.mock.calls.some(([path]) =>
        pathOf(path).startsWith('/communes/'),
      ),
    ).toBe(false);
  });

  it.each(['abc', '2a044', '310440102', ''])(
    'ignores the malformed commune code %j of the URL',
    (code) => {
      window.history.replaceState(null, '', `/?commune=${code}`);
      const fetchMock = stubMapApi();
      render(<FranceMap />);
      expect(communePanel()).toBeNull();
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it('says that a linked commune cannot be found', async () => {
    window.history.replaceState(null, '', '/?commune=31999');
    stubMapApi();
    render(<FranceMap />);
    expect(await screen.findByText('Commune introuvable')).toBeDefined();
    expect(screen.queryByText(/indisponibles pour le moment/)).toBeNull();
  });

  it('keeps the name of the label when the service fails', async () => {
    stubMapApi(() => new Response(null, { status: 502 }));
    render(<FranceMap />);
    emit('load');
    clickOn(balmaLabel);
    expect(
      await screen.findByText(
        'Les informations de cette commune sont indisponibles pour le moment.',
      ),
    ).toBeDefined();
    expect(sheet().getByRole('heading', { name: 'Balma' })).toBeDefined();
    expect(
      screen.getByRole('region', { name: 'Carte de France' }),
    ).toBeDefined();
  });

  it('names a linked commune by its code when the service fails', async () => {
    window.history.replaceState(null, '', '/?commune=31044');
    stubMapApi(() => new Error('down'));
    render(<FranceMap />);
    expect(
      await screen.findByText(
        'Les informations de cette commune sont indisponibles pour le moment.',
      ),
    ).toBeDefined();
    expect(
      sheet().getByRole('heading', { name: 'Commune 31044' }),
    ).toBeDefined();
  });

  it('closes the commune and forgets it in the URL', async () => {
    stubMapApi();
    render(<FranceMap />);
    await clickBalma();
    fireEvent.click(sheet().getByRole('button', { name: 'Fermer' }));
    expect(communePanel()).toBeNull();
    expect(urlParam('commune')).toBeNull();
    expect(fake.filters.at(-1)).toEqual({
      id: 'communes-selected',
      filter: ['==', ['get', 'code'], ''],
    });
  });

  it('closes the commune when the click misses every label and neighbourhood', async () => {
    stubMapApi();
    fake.zoom = 12;
    render(<FranceMap />);
    await clickBalma();
    clickOn();
    expect(communePanel()).toBeNull();
    expect(urlParam('commune')).toBeNull();
    expect(
      screen.getByRole('navigation', { name: 'Quartiers visibles' }),
    ).toBeDefined();
  });
});
