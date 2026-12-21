import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { terrainLayout } from '@/lib/terrain-layout';
import {
  florealDwelling,
  stubSheetApi,
} from '../../../../test/dwelling-fixtures';
import {
  labels,
  leChateau,
  leChateauOutline,
  periods,
} from '../../../../test/neighbourhood-fixtures';
import { DwellingSheet } from './dwelling-sheet';

const BLOCK = 'Quartier : Le Château';

const block = (name = BLOCK): HTMLElement =>
  screen.getByRole('region', { name });

const tabNames = (): string[] =>
  within(screen.getByRole('tablist', { name: 'Rubriques de la fiche' }))
    .getAllByRole('tab')
    .map(({ textContent }) => textContent ?? '');

function renderInQuartier(dwelling = florealDwelling, name = BLOCK): void {
  render(<DwellingSheet dwelling={dwelling} />);
  fireEvent.click(screen.getByRole('tab', { name: 'Quartier' }));
  block(name);
}

const failing = (): Response => new Response(null, { status: 502 });

const legendRow = (name: string, container: HTMLElement): string =>
  (
    within(container).getByRole('button', { name: new RegExp(name) })
      .textContent ?? ''
  ).replace(/\s+/g, ' ');

const groundPath = (container: HTMLElement): string | null =>
  container.querySelector('[data-part=ground]')?.getAttribute('d') ?? null;

const drawnPath = (path: string | null): string =>
  terrainLayout(path)
    .piece.map((ring) => {
      const [first, ...rest] = ring.map(
        ({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`,
      );
      return `M ${first ?? ''} L ${rest.join(' ')} Z`;
    })
    .join(' ');

function pendingOutline(): () => void {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const answered = globalThis.fetch;
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>((url, init) =>
      typeof url === 'string' && url.endsWith('/outline')
        ? gate.then(() => answered(url, init))
        : answered(url, init),
    ),
  );
  return release;
}

function pendingNeighbourhood(): () => void {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const answered = globalThis.fetch;
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>((url, init) =>
      url === '/neighbourhoods/310440104'
        ? gate.then(() => answered(url, init))
        : answered(url, init),
    ),
  );
  return release;
}

describe('DwellingSheet neighbourhood block', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('shows the two price legends, the house one chosen at opening', async () => {
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(legendRow('Prix d’une maison', block())).toContain(
        '3 960 € le m²',
      );
    });
    expect(
      within(block())
        .getByRole('button', { name: /Prix d’une maison/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      within(block()).getByText(
        'Prix médian de 65 ventes de maisons du quartier, de 2021 à 2025.',
      ),
    ).toBeDefined();
    expect(legendRow('Prix d’un appartement', block())).toContain(
      '3 380 € le m²',
    );
  });

  it('chooses the other legend and announces it', async () => {
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(legendRow('Prix d’un appartement', block())).toContain(
        '3 380 € le m²',
      );
    });
    fireEvent.click(
      within(block()).getByRole('button', { name: /Prix d’un appartement/ }),
    );

    expect(
      within(block())
        .getAllByRole('status')
        .map(({ textContent }) => textContent),
    ).toContain('Prix d’un appartement : 3\u202f380 € le m²');
    expect(
      within(block()).getByText(
        'Prix médian de 145 ventes d’appartements du quartier, de 2021 à 2025.',
      ),
    ).toBeDefined();
  });

  it('waits for the prices, then says they could not be read', async () => {
    stubSheetApi({ prices: failing() });
    renderInQuartier();

    expect(legendRow('Prix d’une maison', block())).toContain('…');
    await waitFor(() => {
      expect(legendRow('Prix d’une maison', block())).toContain(
        'Indisponible pour le moment',
      );
    });
    expect(
      within(block()).getByText('Les prix n’ont pas pu être lus.'),
    ).toBeDefined();
  });

  it('says that a price rests on too few sales', async () => {
    stubSheetApi({
      prices: {
        code: '310440104',
        period: { from: 2021, to: 2025 },
        propertyTypes: [
          { propertyType: 'house', price: null, years: [] },
          { propertyType: 'apartment', price: null, years: [] },
        ],
      },
    });
    renderInQuartier();

    await waitFor(() => {
      expect(legendRow('Prix d’une maison', block())).toContain(
        'Données insuffisantes',
      );
    });
    expect(
      within(block()).getByText(
        'Moins de 5 ventes de maisons dans le quartier sur la période.',
      ),
    ).toBeDefined();
    fireEvent.click(
      within(block()).getByRole('button', { name: /Prix d’un appartement/ }),
    );
    expect(
      within(block()).getByText(
        'Moins de 5 ventes d’appartements dans le quartier sur la période.',
      ),
    ).toBeDefined();
  });

  it('waits for the labels, then shows none when the neighbourhood has no DPE', async () => {
    stubSheetApi({
      neighbourhood: {
        ...leChateau,
        energyLabels: labels(0, 0, 0, 0, 0, 0, 0),
        constructionPeriods: periods(0, 0, 0, 0, 0),
      },
    });
    const release = pendingNeighbourhood();
    renderInQuartier();

    expect(
      within(block()).getByText('Chargement des étiquettes du quartier…'),
    ).toBeDefined();
    release();
    await waitFor(() => {
      expect(
        within(block()).getByText(
          'Aucun DPE publié dans ce quartier : sa performance énergétique et l’âge de ses logements sont inconnus.',
        ),
      ).toBeDefined();
    });
    expect(
      within(block()).queryByText(/diagnostics dans le quartier/),
    ).toBeNull();
    expect(block().querySelector('[data-drawing=label-houses]')).toBeNull();
  });

  it.each([
    { name: 'cannot be read', answer: failing() },
    { name: 'is not found', answer: new Response(null, { status: 404 }) },
  ])(
    'shows the failure message when the neighbourhood $name',
    async ({ answer }) => {
      stubSheetApi({ neighbourhood: answer });
      renderInQuartier();

      await waitFor(() => {
        expect(
          within(block()).getByText(
            'Les étiquettes énergie de ce quartier sont indisponibles pour le moment.',
          ),
        ).toBeDefined();
      });
      expect(block().querySelector('[data-drawing=label-houses]')).toBeNull();
    },
  );

  it('shows the houses of the labels under their title', async () => {
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(
        within(block()).getByText('581 diagnostics dans le quartier'),
      ).toBeDefined();
    });
    expect(
      within(block()).getByText(
        'Une maison par étiquette énergie, plus haute quand il y en a plus.',
      ),
    ).toBeDefined();
    expect(block().querySelector('[data-drawing=label-houses]')).not.toBeNull();
  });

  it('links to the neighbourhood page and keeps the block between the risks and the references', async () => {
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(
        within(block()).getByRole('link', {
          name: 'Voir le quartier Le Château',
        }),
      ).toHaveProperty('href', 'http://localhost:3000/quartiers/310440104');
    });
    expect(tabNames().slice(-3)).toEqual(['Risques', 'Quartier', 'Références']);
  });

  it('is left out, with its entry, when the address has no known neighbourhood', () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={{ ...florealDwelling, iris: null }} />);

    expect(
      screen.queryByRole('region', { name: /^Quartier/, hidden: true }),
    ).toBeNull();
    expect(tabNames()).not.toContain('Quartier');
    expect(fetch).not.toHaveBeenCalledWith(
      expect.stringMatching(/^\/neighbourhoods\//),
      expect.anything(),
    );
  });

  it('keeps the terrain rectangular until the outline arrives, then draws its shape', async () => {
    stubSheetApi();
    const release = pendingOutline();
    renderInQuartier();

    const rectangle = groundPath(block());
    expect(rectangle).toBe(drawnPath(null));

    release();
    await waitFor(() => {
      expect(groundPath(block())).toBe(drawnPath(leChateauOutline));
    });
  });

  it('keeps the terrain rectangular when the outline cannot be read, without a message', async () => {
    stubSheetApi({ outline: failing() });
    renderInQuartier();

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/neighbourhoods/310440104/outline',
        expect.anything(),
      );
    });
    expect(groundPath(block())).toBe(drawnPath(null));
    expect(block().textContent).not.toMatch(/contour|forme/i);
  });
});
