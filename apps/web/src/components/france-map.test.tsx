import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FranceMap } from './france-map';

const fake = vi.hoisted(() => ({
  handlers: new Map<string, (event?: unknown) => void>(),
  options: [] as unknown[],
  features: [] as unknown[],
  sources: [] as unknown[],
  hashes: [] as string[],
  jumps: [] as unknown[],
}));

vi.mock('maplibre-gl', () => ({
  setWorkerUrl: vi.fn<() => void>(),
  NavigationControl: class {},
  Map: class {
    constructor(options: unknown) {
      fake.options.push(options);
      fake.hashes.push(window.location.hash);
    }
    addControl(): void {}
    addLayer(): void {}
    addSource(id: string, source: unknown): void {
      fake.sources.push({ id, source });
    }
    on(event: string, handler: (event?: unknown) => void): void {
      fake.handlers.set(event, handler);
    }
    jumpTo(options: unknown): void {
      fake.jumps.push(options);
    }
    queryRenderedFeatures(): unknown[] {
      return fake.features;
    }
    remove(): void {
      window.history.replaceState(null, '', window.location.pathname);
    }
  },
}));

const emit = (event: string): void => {
  act(() => fake.handlers.get(event)?.({ point: { x: 1, y: 2 } }));
};

const floreal = {
  id: '31044_0329_00012',
  label: '12 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.5,
  latitude: 43.6,
};

const building = {
  rnbId: '1K3ZEF251TEQ',
  energyLabel: 'D',
  constructionYear: 2000,
  addresses: [
    floreal,
    {
      ...floreal,
      id: '31044_0329_00014',
      label: '14 Rue Floréal, 31130 Balma',
    },
  ],
};

function stubApi(
  suggestions: { suggestions: unknown[] },
  answer: unknown = building,
): ReturnType<typeof vi.fn<typeof fetch>> {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockImplementation((url) =>
      Promise.resolve(
        Response.json(
          typeof url === 'string' && url.startsWith('/buildings/')
            ? answer
            : suggestions,
        ),
      ),
    );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const field = (): HTMLElement =>
  screen.getByRole('searchbox', { name: 'Rechercher une adresse' });

const search = (value: string): void => {
  fireEvent.change(field(), { target: { value } });
};

const panelRegion = (): HTMLElement | null =>
  screen.queryByRole('region', { name: 'Bâtiment sélectionné' });

const mapRegion = (): HTMLElement =>
  screen.getByRole('region', { name: 'Carte de France' });

describe('FranceMap', () => {
  afterEach(() => {
    cleanup();
    fake.handlers.clear();
    fake.options.length = 0;
    fake.features.length = 0;
    fake.sources.length = 0;
    fake.hashes.length = 0;
    fake.jumps.length = 0;
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('centers the map on the chosen address and opens its building', async () => {
    stubApi({ suggestions: [floreal] });
    render(<FranceMap />);
    search('12 rue');
    fireEvent.click(await screen.findByRole('button', { name: /Rue Floréal/ }));
    expect(fake.jumps).toEqual([{ center: [1.5, 43.6], zoom: 18 }]);
    expect(await screen.findByText('1K3ZEF251TEQ')).toBeDefined();
    expect(
      screen.getByText('12 Rue Floréal, 31130 Balma (+1 adresse)'),
    ).toBeDefined();
    expect(field()).toHaveProperty('value', floreal.label);
  });

  it('closes the building panel for an address without building', async () => {
    stubApi({ suggestions: [{ ...floreal, rnbId: null }] });
    fake.features.push({ properties: { rnb_id: '1K3ZEF251TEQ' } });
    render(<FranceMap />);
    emit('click');
    await screen.findByText('1K3ZEF251TEQ');
    search('12 rue');
    fireEvent.click(await screen.findByRole('button', { name: /Rue Floréal/ }));
    expect(panelRegion()).toBeNull();
    const addressPanel = screen.getByRole('region', {
      name: 'Adresse sélectionnée',
    });
    expect(addressPanel.textContent).toContain(floreal.label);
    expect(
      screen
        .getByRole('link', { name: 'Ouvrir la fiche' })
        .getAttribute('href'),
    ).toBe('/habitations/31044_0329_00012');
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(
      screen.queryByRole('region', { name: 'Adresse sélectionnée' }),
    ).toBeNull();
  });

  it('links the building panel to the sheet of the chosen address', async () => {
    stubApi({ suggestions: [building.addresses[1]] });
    render(<FranceMap />);
    search('14 rue');
    fireEvent.click(await screen.findByRole('button', { name: /Rue Floréal/ }));
    const link = await screen.findByRole('link', { name: 'Ouvrir la fiche' });
    expect(link.getAttribute('href')).toBe('/habitations/31044_0329_00014');
  });

  it('keeps the position in the URL', () => {
    render(<FranceMap />);
    expect(fake.options[0]).toMatchObject({ hash: true });
  });

  it('keeps the position of the URL when React mounts the map twice', () => {
    window.history.replaceState(null, '', '/#17/43.6/1.49');
    render(
      <StrictMode>
        <FranceMap />
      </StrictMode>,
    );
    expect(fake.hashes.at(-1)).toBe('#17/43.6/1.49');
    expect(window.location.hash).toBe('#17/43.6/1.49');
  });

  it('says when the map has finished drawing', () => {
    render(<FranceMap />);
    expect(mapRegion().getAttribute('aria-busy')).toBe('true');
    emit('idle');
    expect(mapRegion().getAttribute('aria-busy')).toBe('false');
    emit('movestart');
    expect(mapRegion().getAttribute('aria-busy')).toBe('true');
  });

  it('loads building tiles from its own origin', () => {
    render(<FranceMap />);
    emit('load');
    expect(fake.sources[0]).toMatchObject({
      id: 'buildings',
      source: {
        tiles: [`${window.location.origin}/tiles/building_map/{z}/{x}/{y}`],
      },
    });
  });

  it('shows the clicked building and writes its addresses in the search field', async () => {
    const fetchMock = stubApi({ suggestions: [] });
    fake.features.push({ properties: { rnb_id: '1K3ZEF251TEQ' } });
    render(<FranceMap />);
    emit('click');
    expect(screen.getByText('Chargement du bâtiment…')).toBeDefined();
    const panel = await screen.findByRole('region', {
      name: 'Bâtiment sélectionné',
    });
    await waitFor(() => {
      expect(panel.textContent).toContain('2000');
    });
    expect(panel.textContent).toContain('D');
    expect(fetchMock).toHaveBeenCalledWith(
      '/buildings/1K3ZEF251TEQ',
      expect.anything(),
    );
    expect(field()).toHaveProperty('value', '12 Rue Floréal, 31130 Balma');
    expect(screen.getByText('(+1 adresse)')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(panelRegion()).toBeNull();
  });

  it('says when a building has no address nor published diagnosis', async () => {
    stubApi(
      { suggestions: [] },
      {
        ...building,
        rnbId: '129FH1SAP811',
        energyLabel: null,
        constructionYear: null,
        addresses: [],
      },
    );
    fake.features.push({ properties: { rnb_id: '129FH1SAP811' } });
    render(<FranceMap />);
    emit('click');
    expect(await screen.findByText('Aucune adresse')).toBeDefined();
    expect(screen.getByText('Aucun DPE publié')).toBeDefined();
    expect(screen.getByText('Année inconnue')).toBeDefined();
    expect(screen.queryByRole('link', { name: 'Ouvrir la fiche' })).toBeNull();
    expect(field()).toHaveProperty('value', '');
  });

  it('explains that a building is unavailable when the API fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(null, { status: 502 })),
    );
    fake.features.push({ properties: { rnb_id: '1K3ZEF251TEQ' } });
    render(<FranceMap />);
    emit('click');
    expect(
      await screen.findByText(
        'Les informations de ce bâtiment sont indisponibles pour le moment.',
      ),
    ).toBeDefined();
  });

  it('shows nothing when the click misses every building', () => {
    render(<FranceMap />);
    emit('click');
    expect(
      screen.queryByRole('region', { name: 'Bâtiment sélectionné' }),
    ).toBeNull();
  });
});
