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
import { leChateauOutline } from '../../../../test/neighbourhood-fixtures';
import { stubWidth } from '../../../../test/risks-fixtures';
import { DwellingSheet } from './dwelling-sheet';

const rows = (container: HTMLElement): HTMLElement[] =>
  within(container)
    .getAllByRole('button')
    .filter((button) => button.getAttribute('aria-pressed') !== null);

const rowTexts = (container: HTMLElement): string[] =>
  rows(container).map(({ textContent }) =>
    (textContent ?? '').replace(/\s+/g, ' '),
  );

const pastille = (container: HTMLElement, number: string): HTMLElement =>
  within(container).getByText(number, { selector: 'button' });

const LOADED_ROWS = [
  '1 Prix d’une maison 3 960 € le m²',
  '2 Prix d’un appartement 3 380 € le m²',
];
const MAISON_EXPLANATION =
  'Prix médian de 65 ventes de maisons du quartier, de 2021 à 2025.';
const APPARTEMENT_EXPLANATION =
  'Prix médian de 145 ventes d’appartements du quartier, de 2021 à 2025.';

describe('Quartier numbered price legends', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  const BLOCK = 'Quartier : Le Château';
  const block = (name = BLOCK): HTMLElement =>
    screen.getByRole('region', { name });
  function renderInQuartier(dwelling = florealDwelling, name = BLOCK): void {
    render(<DwellingSheet dwelling={dwelling} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Quartier' }));
    block(name);
  }
  const failing = (): Response => new Response(null, { status: 502 });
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
  it('numbers the rows in order and hides the pastilles from screen readers', async () => {
    stubWidth(1280);
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(rowTexts(block())).toEqual(LOADED_ROWS);
    });
    for (const number of ['1', '2']) {
      const dot = pastille(block(), number);
      expect(dot.tabIndex).toBe(-1);
      expect(dot.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });

  it('chooses a price from its pastille on the drawing and announces it', async () => {
    stubWidth(1280);
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(rowTexts(block())).toEqual(LOADED_ROWS);
    });
    fireEvent.click(pastille(block(), '2'));
    expect(
      within(block())
        .getByRole('button', { name: /^2 Prix d’un appartement/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      within(block())
        .getAllByRole('status')
        .map(({ textContent }) => textContent),
    ).toContain('Prix d’un appartement : 3\u202f380 € le m²');
  });

  it('activates a row from the keyboard, keeping the focus on it', async () => {
    stubWidth(1280);
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(rowTexts(block())).toEqual(LOADED_ROWS);
    });
    const row = within(block()).getByRole('button', {
      name: /^2 Prix d’un appartement/,
    });
    row.focus();
    fireEvent.click(document.activeElement ?? document.body);

    expect(document.activeElement).toBe(row);
    expect(row.getAttribute('aria-pressed')).toBe('true');
    expect(
      within(block())
        .getAllByRole('status')
        .map(({ textContent }) => textContent),
    ).toContain('Prix d’un appartement : 3\u202f380 € le m²');
  });

  it('shows one explanation at a time in the chosen row', async () => {
    stubWidth(1280);
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(within(block()).getByText(MAISON_EXPLANATION)).toBeDefined();
    });
    fireEvent.click(
      within(block()).getByRole('button', { name: /^2 Prix d’un appartement/ }),
    );

    await waitFor(() => {
      expect(within(block()).queryByText(MAISON_EXPLANATION)).toBeNull();
      expect(within(block()).getByText(APPARTEMENT_EXPLANATION)).toBeDefined();
    });
  });

  it('keeps the choice across the 960 px line', async () => {
    const resize = stubWidth(1280);
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(rows(block()).length).toBe(2);
    });
    fireEvent.click(
      within(block()).getByRole('button', { name: /^2 Prix d’un appartement/ }),
    );

    resize(390);
    expect(
      within(block())
        .getByRole('button', { name: /^2 Prix d’un appartement/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');

    resize(1280);
    expect(
      within(block())
        .getByRole('button', { name: /^2 Prix d’un appartement/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('keeps the choice when the tab changes', async () => {
    stubWidth(1280);
    stubSheetApi();
    renderInQuartier();

    await waitFor(() => {
      expect(rows(block()).length).toBe(2);
    });
    fireEvent.click(
      within(block()).getByRole('button', { name: /^2 Prix d’un appartement/ }),
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Énergie' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Quartier' }));

    expect(
      within(block())
        .getByRole('button', { name: /^2 Prix d’un appartement/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('keeps the choice when the prices arrive', async () => {
    stubWidth(1280);
    stubSheetApi();
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const answered = globalThis.fetch;
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>((url, init) =>
        typeof url === 'string' && url.endsWith('/prices')
          ? gate.then(() => answered(url, init))
          : answered(url, init),
      ),
    );
    renderInQuartier();

    await waitFor(() => {
      expect(rowTexts(block())).toEqual([
        '1 Prix d’une maison …',
        '2 Prix d’un appartement …',
      ]);
    });
    fireEvent.click(
      within(block()).getByRole('button', { name: /^2 Prix d’un appartement/ }),
    );
    release();

    await waitFor(() => {
      expect(rowTexts(block())).toEqual(LOADED_ROWS);
    });
    expect(
      within(block())
        .getByRole('button', { name: /^2 Prix d’un appartement/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      within(block())
        .getByRole('button', { name: /^1 Prix d’une maison/ })
        .getAttribute('aria-pressed'),
    ).toBe('false');
  });

  it('keeps the choice when the contour arrives', async () => {
    stubWidth(1280);
    stubSheetApi();
    const release = pendingOutline();
    renderInQuartier();

    await waitFor(() => {
      expect(rows(block()).length).toBe(2);
    });
    fireEvent.click(
      within(block()).getByRole('button', { name: /^2 Prix d’un appartement/ }),
    );
    release();

    await waitFor(() => {
      expect(groundPath(block())).toBe(drawnPath(leChateauOutline));
    });
    expect(
      within(block())
        .getByRole('button', { name: /^2 Prix d’un appartement/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(pastille(block(), '2')).toBeDefined();
  });

  it('keeps both pastilles while the prices load, fail or rest on too few sales', async () => {
    stubWidth(1280);
    stubSheetApi({ prices: failing() });
    renderInQuartier();

    expect(pastille(block(), '1')).toBeDefined();
    expect(pastille(block(), '2')).toBeDefined();
    await waitFor(() => {
      expect(rowTexts(block())).toEqual([
        '1 Prix d’une maison Indisponible pour le moment',
        '2 Prix d’un appartement Indisponible pour le moment',
      ]);
    });
    expect(pastille(block(), '1')).toBeDefined();
    expect(pastille(block(), '2')).toBeDefined();
  });
});
