import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type DrawingColumn, DrawingColumns } from './drawing-columns';

function stubWidth(width: number): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: width >= 960,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}

function shown(element: HTMLElement): boolean {
  return element.closest('[hidden]') === null;
}

const CONSTRUCTION: DrawingColumn = {
  key: 'construction',
  title: 'Construction',
  body: {
    rows: [
      { label: 'Usage', value: 'Habitat individuel' },
      {
        label: 'Année, selon les fichiers fonciers',
        value: '2000',
        detail: 'Année de la construction principale.',
      },
    ],
  },
};

const REGISTRY: DrawingColumn = {
  key: 'registre',
  title: 'Le registre',
  body: { text: <p>Toute copropriété doit être immatriculée.</p> },
};

function column(index: number): DrawingColumn {
  return {
    key: `colonne-${index}`,
    title: `Colonne ${index}`,
    body: { text: `Texte ${index}` },
  };
}

const ARGILES: DrawingColumn = {
  key: 'argiles',
  title: 'Argiles',
  body: { text: 'Un sol argileux gonfle quand il est humide.' },
  fold: { name: 'Argiles', value: 'Exposition forte' },
};

const RADON: DrawingColumn = {
  key: 'radon',
  title: 'Radon',
  body: { text: 'Le radon est un gaz radioactif naturel.' },
  fold: { name: 'Radon', value: '1, faible' },
};

describe('DrawingColumns', () => {
  beforeEach(() => stubWidth(1280));
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('caps a long value at 60 % of the row and lets it wrap, even without spaces', () => {
    render(
      <DrawingColumns
        columns={[
          {
            key: 'identifiant',
            body: {
              rows: [
                {
                  label: 'Accessibilité',
                  value: 'Aucun logement accessible signalé',
                },
                {
                  label: 'Identifiant',
                  value: 'BDNB-1K3ZEF251TEQ1K3ZEF251TEQ',
                },
              ],
            },
          },
        ]}
      />,
    );

    for (const name of ['Accessibilité', 'Identifiant']) {
      const value = screen.getByRole('definition', { name });
      expect(value.className).toContain('[overflow-wrap:anywhere]');
      expect(value.parentElement?.className).toContain(
        'grid-cols-[minmax(0,1fr)_fit-content(60%)]',
      );
    }
  });

  it('reads each value with its label, and its detail below', () => {
    render(<DrawingColumns columns={[CONSTRUCTION]} />);

    expect(screen.getByRole('definition', { name: 'Usage' }).textContent).toBe(
      'Habitat individuel',
    );
    expect(
      screen.getByRole('definition', {
        name: 'Année, selon les fichiers fonciers',
      }).textContent,
    ).toBe('2000');
    expect(screen.getAllByRole('term').map((term) => term.textContent)).toEqual(
      ['Usage', 'Année, selon les fichiers fonciers'],
    );
    expect(
      screen.getByText('Année de la construction principale.').tagName,
    ).toBe('DD');
  });

  it('shows a column of text, a column without a title and a column of two titled groups', () => {
    render(
      <DrawingColumns
        columns={[
          REGISTRY,
          { key: 'sans-titre', body: { text: 'Une colonne sans titre.' } },
          {
            key: 'deux-groupes',
            title: 'Le quartier',
            body: {
              groups: [
                {
                  title: 'Louer',
                  body: { rows: [{ label: 'Loyer', value: '13,5 € le m²' }] },
                },
                { title: 'L’été en ville', body: { text: 'Pas étudié.' } },
              ],
            },
          },
        ]}
      />,
    );

    expect(
      screen.getAllByRole('heading').map((heading) => heading.textContent),
    ).toEqual(['Le registre', 'Le quartier', 'Louer', 'L’été en ville']);
    expect(screen.getByRole('heading', { name: 'Louer' }).tagName).toBe('H4');
    expect(
      screen.getByText('Toute copropriété doit être immatriculée.'),
    ).toBeDefined();
    expect(screen.getByText('Une colonne sans titre.')).toBeDefined();
    expect(screen.getByRole('definition', { name: 'Loyer' }).textContent).toBe(
      '13,5 € le m²',
    );
  });

  it.each([
    [1, 'min-[960px]:grid-cols-1'],
    [2, 'min-[960px]:grid-cols-2'],
    [3, 'min-[960px]:grid-cols-3'],
    [4, 'min-[960px]:grid-cols-3'],
  ])(
    'lays %i columns out in order, at most three to a row, stacked under 960 px',
    (count, perRow) => {
      const columns = Array.from({ length: count }, (_, index) =>
        column(index + 1),
      );
      render(<DrawingColumns columns={columns} />);

      const headings = screen.getAllByRole('heading', { level: 3 });
      expect(headings.map((heading) => heading.textContent)).toEqual(
        columns.map(({ title }) => title),
      );
      const grid = headings[0]?.parentElement?.parentElement;
      expect(grid?.className).toContain('grid-cols-1');
      expect(grid?.className).toContain(perRow);
    },
  );

  it('puts the right half first, then the note, the columns and the source last', () => {
    render(
      <DrawingColumns
        aside={<p>581 diagnostics dans le quartier</p>}
        note={<p>Un ensemble de 3 bâtiments accolés.</p>}
        source={<p>Source : RNB, BDNB (CSTB)</p>}
        columns={[CONSTRUCTION]}
      />,
    );

    const text = document.body.textContent;
    const order = [
      '581 diagnostics dans le quartier',
      'Un ensemble de 3 bâtiments accolés.',
      'Construction',
      'Source : RNB, BDNB (CSTB)',
    ].map((part) => text.indexOf(part));
    expect(order.every((position) => position >= 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it('keeps the right half readable by screen readers, hidden only visually from 960 px', () => {
    render(
      <DrawingColumns
        aside={<p>581 diagnostics dans le quartier</p>}
        columns={[CONSTRUCTION]}
      />,
    );

    const aside = screen.getByText('581 diagnostics dans le quartier');
    expect(aside.parentElement?.className).toBe('min-[960px]:sr-only');
    expect(aside.closest('[aria-hidden], [inert]')).toBeNull();
  });

  it('leaves the folding columns open from 960 px', () => {
    render(<DrawingColumns columns={[ARGILES]} />);

    expect(screen.getByRole('heading', { name: 'Argiles' })).toBeDefined();
    expect(screen.queryByRole('button')).toBeNull();
    expect(
      shown(screen.getByText('Un sol argileux gonfle quand il est humide.')),
    ).toBe(true);
  });

  it('folds a column into a closed line under 960 px, opened with the mouse', () => {
    stubWidth(390);
    render(<DrawingColumns columns={[ARGILES, CONSTRUCTION]} />);

    const line = screen.getByRole('button', {
      name: 'Argiles Exposition forte',
    });
    const explanation = screen.getByText(
      'Un sol argileux gonfle quand il est humide.',
    );
    expect(line.getAttribute('aria-expanded')).toBe('false');
    expect(shown(explanation)).toBe(false);
    expect(screen.getByRole('heading', { name: 'Construction' })).toBeDefined();

    fireEvent.click(line);

    expect(line.getAttribute('aria-expanded')).toBe('true');
    expect(shown(explanation)).toBe(true);

    fireEvent.click(line);

    expect(shown(explanation)).toBe(false);
  });

  it('opens each folding line on its own, with the keyboard', () => {
    stubWidth(390);
    render(<DrawingColumns columns={[ARGILES, RADON]} />);

    const argiles = screen.getByRole('button', { name: /^Argiles/ });
    const radon = screen.getByRole('button', { name: /^Radon/ });
    expect(radon.tagName).toBe('BUTTON');
    expect(radon.tabIndex).toBe(0);
    radon.focus();
    expect(document.activeElement).toBe(radon);

    fireEvent.click(radon);

    expect(radon.getAttribute('aria-expanded')).toBe('true');
    expect(argiles.getAttribute('aria-expanded')).toBe('false');
    expect(
      shown(screen.getByText('Le radon est un gaz radioactif naturel.')),
    ).toBe(true);
    expect(
      shown(screen.getByText('Un sol argileux gonfle quand il est humide.')),
    ).toBe(false);
  });
});
