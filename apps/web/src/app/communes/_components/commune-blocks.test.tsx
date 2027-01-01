import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  balma,
  balmaCommuneRents,
  balmaPrices,
  type CommuneAnswers,
  stubCommuneApi,
} from '../../../../test/commune-fixtures';
import { resetFake } from '../../../../test/maplibre-fake';
import { labels, pageProps } from '../../../../test/neighbourhood-fixtures';
import { CommuneContent } from './commune-content';

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

const failing = () => new Response(null, { status: 502 });

async function showPage(code: string, answers: CommuneAnswers): Promise<void> {
  stubCommuneApi(answers);
  render(await CommuneContent(pageProps(code)));
}

const figure = (label: string): string =>
  (screen.getByText(label).parentElement?.textContent ?? '').replace(
    /\s/g,
    ' ',
  );

const follows = (first: HTMLElement, second: HTMLElement): boolean =>
  (first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING) !==
  0;

function textNodes(root: Node): string[] {
  return [...root.childNodes].flatMap((node) =>
    node.nodeType === Node.TEXT_NODE
      ? [node.textContent ?? '']
      : textNodes(node),
  );
}

describe('the blocks of the commune page', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  it('cuts the price line at a year under 5 sales and reaches its tooltip with the keyboard', async () => {
    await showPage('31044', { commune: balma });

    const house = document.querySelector('[data-series="house"] path');
    expect(house?.getAttribute('d')?.match(/[ML]/g)).toEqual([
      'M',
      'L',
      'M',
      'L',
    ]);
    const year = screen.getByRole('button', { name: /^2022 :/ });
    fireEvent.focus(year);
    expect(
      within(screen.getByRole('tooltip'))
        .getAllByText(/./)
        .map(({ textContent }) => textContent.replace(/\s/g, ' ')),
    ).toEqual([
      '2022',
      'Maisons : 4 310 €/m², 66 ventes',
      'Appartements : 3 490 €/m², 251 ventes',
    ]);
    expect(screen.getByText('Voir le détail par année')).toBeDefined();
    expect(
      screen.getByText(
        'Source : DVF (Demandes de valeurs foncières), DGFiP, ventes de 2021 à 2025.',
      ),
    ).toBeDefined();
  });

  it('omits neighbourhood links for a split commune', async () => {
    await showPage('31044', { commune: balma });

    expect(screen.queryByRole('region', { name: /^Quartiers de/ })).toBeNull();
    for (const { name } of balma.neighbourhoods) {
      expect(screen.queryByRole('link', { name })).toBeNull();
    }
  });

  it('places the housing and the living standard blocks after the rents and the energy, and names the housing in its missing message', async () => {
    await showPage('31044', { commune: balma });

    const energy = screen.getByRole('region', {
      name: 'Énergie des logements',
    });
    const housing = screen.getByRole('region', {
      name: 'Logements de la commune',
    });
    const standard = screen.getByRole('region', { name: 'Niveau de vie' });
    expect(follows(energy, housing)).toBe(true);
    expect(follows(housing, standard)).toBe(true);
    expect(housing.textContent).toContain(
      'Le recensement ne donne pas les logements de tous les quartiers de cette commune.',
    );
    expect(housing.textContent).toContain(
      'Source : Insee, recensement de la population 2023.',
    );
  });

  it('omits the neighbourhood list when prices fail', async () => {
    await showPage('31044', { commune: balma, prices: failing() });

    expect(screen.queryByRole('region', { name: /^Quartiers de/ })).toBeNull();
  });

  it('speaks of the commune in the energy block when no DPE gives a label', async () => {
    await showPage('31044', {
      commune: {
        ...balma,
        energyLabels: labels(),
      },
    });

    const energy = screen.getByRole('region', {
      name: 'Énergie des logements',
    });
    expect(energy.textContent).toContain(
      'Aucun DPE publié dans cette commune n’indique d’étiquette énergie.',
    );
  });

  it('shows every other part when the prices, the rents and the outlines fail', async () => {
    await showPage('31044', {
      commune: balma,
      prices: failing(),
      rents: new Error('timeout'),
      territory: failing(),
    });

    expect(
      screen.getByText(
        'Les prix de cette commune sont indisponibles pour le moment.',
      ),
    ).toBeDefined();
    expect(figure('Maisons, prix médian')).toBe(
      'Maisons, prix médian–Indisponible pour le moment',
    );
    expect(figure('Appartements, prix médian')).toBe(
      'Appartements, prix médian–Indisponible pour le moment',
    );
    expect(
      screen.getByText(
        'Les loyers de cette commune sont indisponibles pour le moment.',
      ),
    ).toBeDefined();
    expect(screen.queryByRole('img', { name: /^Contour/ })).toBeNull();
    expect(figure('Bâtiments')).toBe('Bâtiments6 315selon le RNB');
    expect(screen.getByText('Étiquettes énergie')).toBeDefined();
    expect(screen.queryByRole('region', { name: /^Quartiers de/ })).toBeNull();
  });

  it('shows no individual sale: no sale date and no amount but medians and rents', async () => {
    await showPage('31044', { commune: balma, rents: balmaCommuneRents });

    const text = textNodes(document.body)
      .join(' | ')
      .replace(/\s/g, ' ')
      .replace('données récupérées le 20/11/2026', '');
    expect(text).not.toMatch(/\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2}/);
    expect(text).not.toMatch(/\d ?€(?!\/m²)/);
    const medians = new Set(
      balmaPrices.propertyTypes.flatMap(({ price, years }) =>
        [price, ...years.map((year) => year.price)].flatMap((value) =>
          value === null ? [] : [value.medianPricePerSqm],
        ),
      ),
    );
    const amounts = [...text.matchAll(/(\d[\d ,]*)(?: \| )?€\/m²/g)].map(
      ([, value]) => Number((value ?? '').replace(/\D/g, '')),
    );
    const rents = [149, 135, 117, 156, 114, 195];
    expect(amounts).toContain(4310);
    expect(amounts).not.toContain(3610);
    expect(amounts).toContain(149);
    expect(
      amounts.filter(
        (amount) => !medians.has(amount) && !rents.includes(amount),
      ),
    ).toEqual([]);
  });
});
