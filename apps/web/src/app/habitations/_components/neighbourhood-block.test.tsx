import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  florealDwelling,
  stubSheetApi,
} from '../../../../test/dwelling-fixtures';
import { labels, leChateau } from '../../../../test/neighbourhood-fixtures';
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

const row = (label: string, container: HTMLElement): string => {
  const parent = within(container).getByText(label).parentElement;
  return parent === null
    ? ''
    : [...parent.children]
        .map((child) => child.textContent ?? '')
        .join(' ')
        .replace(/\s+/g, ' ');
};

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

  it('shows the two prices as plain rows, house first, each with its explanation', async () => {
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(row('Prix d’une maison', block())).toContain('3 960 € le m²');
    });
    expect(
      within(block()).getByText(
        'Prix médian de 65 ventes de maisons du quartier, de 2021 à 2025.',
      ),
    ).toBeDefined();
    expect(
      within(block()).getByText(
        'Prix médian de 145 ventes d’appartements du quartier, de 2021 à 2025.',
      ),
    ).toBeDefined();
    const labels = within(block())
      .getAllByText(/Prix d’une? (maison|appartement)/)
      .map(({ textContent }) => textContent ?? '');
    expect(labels).toEqual(['Prix d’une maison', 'Prix d’un appartement']);
  });

  it('drops the terrain and the outline request from the block', async () => {
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(row('Prix d’une maison', block())).toContain('3 960');
    });
    expect(block().querySelector('[data-drawing=terrain]')).toBeNull();
    expect(block().querySelector('[data-drawing=label-houses]')).not.toBeNull();
    expect(fetch).not.toHaveBeenCalledWith(
      expect.stringContaining('/outline'),
      expect.anything(),
    );
    expect(block().textContent).not.toMatch(/contour/i);
  });

  it('leaves no button, no pressed state and no announcement for the prices', async () => {
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(row('Prix d’une maison', block())).toContain('3 960');
    });
    expect(within(block()).queryAllByRole('button')).toHaveLength(0);
    expect(within(block()).queryAllByRole('status')).toHaveLength(0);
    expect(block().querySelector('output')).toBeNull();
  });

  it('associates each price and its explanation with their label for screen readers', async () => {
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(row('Prix d’une maison', block())).toContain('3 960');
    });
    for (const name of ['Prix d’une maison', 'Prix d’un appartement']) {
      const labelled = within(block()).getAllByRole('definition', { name });
      expect(labelled).toHaveLength(2);
      const ids = new Set(
        labelled.map((definition) =>
          definition.getAttribute('aria-labelledby'),
        ),
      );
      expect(ids.size).toBe(1);
      const id = labelled[0]?.getAttribute('aria-labelledby');
      expect(document.getElementById(id ?? '')?.textContent).toBe(name);
    }
  });

  it('waits for the prices, then says they could not be read while the houses stay', async () => {
    stubSheetApi({ prices: failing() });
    renderInQuartier();

    expect(row('Prix d’une maison', block())).toContain('…');
    await waitFor(() => {
      expect(row('Prix d’une maison', block())).toContain(
        'Indisponible pour le moment',
      );
    });
    expect(row('Prix d’un appartement', block())).toContain(
      'Indisponible pour le moment',
    );
    expect(
      within(block()).getAllByText('Les prix n’ont pas pu être lus.'),
    ).toHaveLength(2);
    await waitFor(() => {
      expect(
        within(block()).getByText('581 diagnostics dans le quartier'),
      ).toBeDefined();
    });
    expect(block().querySelector('[data-drawing=label-houses]')).not.toBeNull();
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
      expect(row('Prix d’une maison', block())).toContain(
        'Données insuffisantes',
      );
    });
    expect(
      within(block()).getByText(
        'Moins de 5 ventes de maisons dans le quartier sur la période.',
      ),
    ).toBeDefined();
    expect(
      within(block()).getByText(
        'Moins de 5 ventes d’appartements dans le quartier sur la période.',
      ),
    ).toBeDefined();
  });

  it('waits for the labels, then says none when the neighbourhood has no DPE while the prices stay', async () => {
    stubSheetApi({
      neighbourhood: {
        ...leChateau,
        energyLabels: labels(0, 0, 0, 0, 0, 0, 0),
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
          'Aucun DPE publié dans ce quartier n’indique d’étiquette énergie.',
        ),
      ).toBeDefined();
    });
    expect(
      within(block()).queryByText(/diagnostics dans le quartier/),
    ).toBeNull();
    expect(block().querySelector('[data-drawing=label-houses]')).toBeNull();
    await waitFor(() => {
      expect(row('Prix d’une maison', block())).toContain('3 960');
    });
  });

  it.each([
    { name: 'cannot be read', answer: failing() },
    { name: 'is not found', answer: new Response(null, { status: 404 }) },
  ])(
    'shows the failure message when the neighbourhood $name while the prices stay',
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
      await waitFor(() => {
        expect(row('Prix d’une maison', block())).toContain('3 960');
      });
    },
  );

  it('keeps both explanations when the tab comes back', async () => {
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(row('Prix d’une maison', block())).toContain('3 960');
    });
    fireEvent.click(screen.getByRole('tab', { name: 'Énergie' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Quartier' }));

    expect(
      within(block()).getByText(
        'Prix médian de 65 ventes de maisons du quartier, de 2021 à 2025.',
      ),
    ).toBeDefined();
    expect(
      within(block()).getByText(
        'Prix médian de 145 ventes d’appartements du quartier, de 2021 à 2025.',
      ),
    ).toBeDefined();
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
});
