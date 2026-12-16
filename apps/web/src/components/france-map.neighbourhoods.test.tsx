import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { emit, fake, resetFake } from '../../test/maplibre-fake';
import { FranceMap } from './france-map';

vi.mock('maplibre-gl', () => import('../../test/maplibre-fake'));

const centreAncien = {
  code: '310440103',
  name: 'Centre Ancien',
  communeCode: '31044',
  communeName: 'Balma',
  buildings: 953,
  energyLabels: {
    diagnoses: 417,
    counts: [
      { label: 'A', count: 17 },
      { label: 'B', count: 50 },
      { label: 'C', count: 250 },
      { label: 'D', count: 60 },
      { label: 'E', count: 30 },
      { label: 'F', count: 8 },
      { label: 'G', count: 2 },
    ],
  },
  constructionPeriods: {
    diagnoses: 260,
    counts: [
      { from: null, to: 1948, count: 26 },
      { from: 1949, to: 1974, count: 52 },
      { from: 1975, to: 2000, count: 130 },
      { from: 2001, to: 2012, count: 26 },
      { from: 2013, to: null, count: 26 },
    ],
  },
};

const withoutDiagnosis = {
  ...centreAncien,
  energyLabels: { diagnoses: 0, counts: [] },
  constructionPeriods: { diagnoses: 0, counts: [] },
};

const floreal = {
  id: '31044_0329_00012',
  label: '12 Rue Floréal, 31130 Balma',
  rnbId: null,
  longitude: 1.5,
  latitude: 43.6,
};

function stubApi(answer: Response | null = Response.json(centreAncien)) {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockImplementation((url) =>
      Promise.resolve(
        typeof url === 'string' && url.startsWith('/neighbourhoods/')
          ? (answer?.clone() ?? new Response(null, { status: 502 }))
          : Response.json({ suggestions: [floreal] }),
      ),
    );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const panel = (): HTMLElement | null =>
  screen.queryByRole('region', { name: 'Quartier sélectionné' });

const quartierInUrl = (): string | null =>
  new URLSearchParams(window.location.search).get('quartier');

const highlighted = (): unknown => fake.filters.at(-1);

async function clickCentreAncien(): Promise<HTMLElement> {
  fake.features.push({
    properties: { code: '310440103', name: 'Centre Ancien', commune: 'Balma' },
  });
  emit('load');
  emit('click');
  return screen.findByRole('heading', { name: 'Centre Ancien' });
}

describe('FranceMap neighbourhoods', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('draws the IRIS zones from their tiles, below the zoom of the buildings', () => {
    render(<FranceMap />);
    emit('load');
    expect(fake.sources[1]).toMatchObject({
      id: 'neighbourhoods',
      source: {
        tiles: [`${window.location.origin}/tiles/iris_map/{z}/{x}/{y}`],
        minzoom: 10,
      },
    });
    expect(fake.layers).toContain('neighbourhoods-outline');
  });

  it('opens the sheet of the clicked neighbourhood, highlights it and writes it in the URL', async () => {
    const fetchMock = stubApi();
    render(<FranceMap />);
    await clickCentreAncien();
    const sheet = within(panel() ?? document.body);

    expect(fetchMock).toHaveBeenCalledWith(
      '/neighbourhoods/310440103',
      expect.anything(),
    );
    expect(sheet.getByText('Balma · IRIS 310440103')).toBeDefined();
    expect(sheet.getByText('953')).toBeDefined();
    const labels = sheet.getByRole('figure');
    expect(labels.textContent).toContain('Étiquettes énergie sur 417 DPE');
    expect(
      within(labels)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual([
      'A 17 (4 %)',
      'B 50 (12 %)',
      'C 250 (60 %)',
      'D 60 (14 %)',
      'E 30 (7 %)',
      'F 8 (2 %)',
      'G 2 (< 1 %)',
    ]);
    expect(
      sheet.queryByRole('table', { name: /Période de construction/ }),
    ).toBeNull();
    fireEvent.click(
      sheet.getByRole('button', { name: 'Ouvrir la fiche du quartier' }),
    );
    const periods = sheet.getByRole('table', {
      name: /Période de construction/,
    });
    expect(periods.textContent).toContain('(sur 260 DPE indiquant l’année)');
    expect(periods.textContent).toContain('Avant 1949');
    expect(periods.textContent).toContain('2013 et après');
    expect(quartierInUrl()).toBe('310440103');
    expect(highlighted()).toEqual({
      id: 'neighbourhoods-selected',
      filter: ['==', ['get', 'code'], '310440103'],
    });
  });

  it('says clearly that a neighbourhood has no diagnosis', async () => {
    stubApi(Response.json(withoutDiagnosis));
    render(<FranceMap />);
    await clickCentreAncien();
    expect(screen.getByText(/Aucun DPE publié dans ce quartier/)).toBeDefined();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('reopens the neighbourhood of the URL', async () => {
    window.history.replaceState(null, '', '/?quartier=310440103#12/43.6/1.5');
    const fetchMock = stubApi();
    render(<FranceMap />);
    expect(screen.getByText('Chargement du quartier…')).toBeDefined();
    expect(
      await screen.findByRole('heading', { name: 'Centre Ancien' }),
    ).toBeDefined();
    expect(fetchMock).toHaveBeenCalledWith(
      '/neighbourhoods/310440103',
      expect.anything(),
    );
    emit('load');
    expect(highlighted()).toMatchObject({
      filter: ['==', ['get', 'code'], '310440103'],
    });
  });

  it('closes the sheet and forgets it in the URL', async () => {
    stubApi();
    render(<FranceMap />);
    await clickCentreAncien();
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(panel()).toBeNull();
    expect(quartierInUrl()).toBeNull();
    expect(highlighted()).toMatchObject({
      filter: ['==', ['get', 'code'], ''],
    });
  });

  it('closes the sheet when the click misses every neighbourhood', async () => {
    stubApi();
    render(<FranceMap />);
    await clickCentreAncien();
    fake.features.length = 0;
    emit('click');
    expect(panel()).toBeNull();
  });

  it('lists the neighbourhoods in view as buttons, to select one with the keyboard', async () => {
    stubApi();
    fake.zoom = 12;
    render(<FranceMap />);
    emit('load');
    expect(
      screen.getByText(
        'Aucun quartier à l’écran : zoomez sur le territoire pilote pour voir ses quartiers.',
      ),
    ).toBeDefined();
    fake.features.push(
      {
        properties: { code: '310440104', name: 'Le Château', commune: 'Balma' },
      },
      {
        properties: {
          code: '310440103',
          name: 'Centre Ancien',
          commune: 'Balma',
        },
      },
      {
        properties: {
          code: '310440103',
          name: 'Centre Ancien',
          commune: 'Balma',
        },
      },
    );
    emit('idle');
    const list = screen.getByRole('navigation', { name: 'Quartiers visibles' });
    const buttons = within(list).getAllByRole('button');
    expect(buttons.map((button) => button.textContent)).toEqual([
      'Centre Ancien, Balma',
      'Le Château, Balma',
    ]);
    const choice = within(list).getByRole('button', {
      name: /^Centre Ancien/,
    });
    choice.focus();
    fireEvent.click(choice);
    expect(
      await screen.findByRole('heading', { name: 'Centre Ancien' }),
    ).toBeDefined();
    expect(document.activeElement).toBe(
      screen.getByRole('region', { name: 'Quartier sélectionné' }),
    );
    expect(choice.getAttribute('aria-current')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(document.activeElement).toBe(choice);
  });

  it('keeps the periods of diagnoses that have no energy label', async () => {
    stubApi(
      Response.json({
        ...centreAncien,
        energyLabels: { diagnoses: 0, counts: [] },
      }),
    );
    render(<FranceMap />);
    await clickCentreAncien();
    expect(
      screen.getByText(
        'Aucun DPE de ce quartier n’indique d’étiquette énergie.',
      ),
    ).toBeDefined();
    fireEvent.click(
      screen.getByRole('button', { name: 'Ouvrir la fiche du quartier' }),
    );
    expect(
      screen.getByRole('table', { name: /Période de construction/ }),
    ).toBeDefined();
    expect(screen.queryByText(/Aucun DPE publié dans ce quartier/)).toBeNull();
  });

  it('says that a linked neighbourhood cannot be found', async () => {
    window.history.replaceState(null, '', '/?quartier=310449999');
    stubApi(new Response(null, { status: 404 }));
    render(<FranceMap />);
    expect(await screen.findByText('Quartier introuvable')).toBeDefined();
    expect(screen.queryByText(/indisponibles pour le moment/)).toBeNull();
  });

  it('explains that a neighbourhood is unavailable when the API fails', async () => {
    stubApi(null);
    render(<FranceMap />);
    fake.features.push({
      properties: {
        code: '310440103',
        name: 'Centre Ancien',
        commune: 'Balma',
      },
    });
    emit('click');
    expect(
      await screen.findByText(
        'Les informations de ce quartier sont indisponibles pour le moment.',
      ),
    ).toBeDefined();
  });

  it('closes the neighbourhood when an address is chosen', async () => {
    stubApi();
    render(<FranceMap />);
    await clickCentreAncien();
    fireEvent.change(
      screen.getByRole('searchbox', { name: 'Rechercher une adresse' }),
      { target: { value: '12 rue' } },
    );
    fireEvent.click(await screen.findByRole('button', { name: /Rue Floréal/ }));
    expect(panel()).toBeNull();
    expect(quartierInUrl()).toBeNull();
  });
});
