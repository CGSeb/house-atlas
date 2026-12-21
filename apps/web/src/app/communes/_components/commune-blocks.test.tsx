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

const neighbourhoodsBlock = () =>
  screen.getByRole('region', { name: 'Quartiers de Balma' });

const follows = (first: HTMLElement, second: HTMLElement): boolean =>
  (first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING) !==
  0;

const neighbourhoodRows = (): string[][] =>
  within(neighbourhoodsBlock())
    .getAllByRole('listitem')
    .map((item) => [
      within(item).getByRole('link').textContent,
      within(item).getByRole('link').getAttribute('href') ?? '',
      (item.lastElementChild?.textContent ?? '').replace(/\s/g, ' '),
    ]);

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

  it('lists the neighbourhoods of Balma in alphabetical order, with the median price of their apartments', async () => {
    await showPage('31044', { commune: balma });

    expect(neighbourhoodRows()).toEqual([
      ['Centre', '/quartiers/310440101', '3 610 €/m²'],
      ['Centre Ancien', '/quartiers/310440103', '3 720 €/m²'],
      ['La Plaine', '/quartiers/310440102', '3 480 €/m²'],
      ['Lasbordes', '/quartiers/310440106', '3 290 €/m²'],
      ['Le Château', '/quartiers/310440104', '3 380 €/m²'],
      ['Saint-Clair-Coteaux', '/quartiers/310440105', '3 550 €/m²'],
      [
        'Zone d’Activités Nord',
        '/quartiers/310440108',
        'Données insuffisantes',
      ],
      ['Zone d’Activités Sud', '/quartiers/310440107', 'Données insuffisantes'],
    ]);
    expect(screen.getByRole('link', { name: 'La Plaine' }).className).toBe(
      'text-foreground underline',
    );
  });

  it('places the housing and the living standard blocks after the rents and the energy, before the neighbourhoods, and names the housing in its missing message', async () => {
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
    expect(follows(standard, neighbourhoodsBlock())).toBe(true);
    expect(housing.textContent).toContain(
      'Le recensement ne donne pas les logements de tous les quartiers de cette commune.',
    );
    expect(housing.textContent).toContain(
      'Source : Insee, recensement de la population 2023.',
    );
  });

  it('keeps the names and links of the neighbourhoods when the prices fail', async () => {
    await showPage('31044', { commune: balma, prices: failing() });

    const rows = neighbourhoodRows();
    expect(rows.map(([name]) => name)).toHaveLength(8);
    expect(rows[0]).toEqual([
      'Centre',
      '/quartiers/310440101',
      'Indisponible pour le moment',
    ]);
    expect(
      rows.every(([, , price]) => price === 'Indisponible pour le moment'),
    ).toBe(true);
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
    expect(neighbourhoodRows()).toHaveLength(8);
  });

  it('shows no individual sale: no sale date and no amount but medians and rents', async () => {
    await showPage('31044', { commune: balma, rents: balmaCommuneRents });

    const text = textNodes(document.body)
      .join(' | ')
      .replace(/\s/g, ' ')
      .replace('données récupérées le 20/11/2026', '');
    expect(text).not.toMatch(/\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2}/);
    expect(text).not.toMatch(/\d ?€(?!\/m²)/);
    const medians = new Set([
      ...balmaPrices.propertyTypes.flatMap(({ price, years }) =>
        [price, ...years.map((year) => year.price)].flatMap((value) =>
          value === null ? [] : [value.medianPricePerSqm],
        ),
      ),
      ...balmaPrices.neighbourhoods.flatMap(({ medianPricePerSqm }) =>
        medianPricePerSqm === null ? [] : [medianPricePerSqm],
      ),
    ]);
    const amounts = [...text.matchAll(/(\d[\d ,]*)(?: \| )?€\/m²/g)].map(
      ([, value]) => Number((value ?? '').replace(/\D/g, '')),
    );
    const rents = [149, 135, 117, 156, 114, 195];
    expect(amounts).toContain(4310);
    expect(amounts).toContain(3610);
    expect(amounts).toContain(149);
    expect(
      amounts.filter(
        (amount) => !medians.has(amount) && !rents.includes(amount),
      ),
    ).toEqual([]);
  });
});
