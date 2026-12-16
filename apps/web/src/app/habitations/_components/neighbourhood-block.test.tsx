import {
  cleanup,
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
import { resetFake } from '../../../../test/maplibre-fake';
import { balmaRents } from '../../../../test/neighbourhood-fixtures';
import { DwellingSheet } from './dwelling-sheet';

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

const BLOCK = 'Quartier : Le Château';

const block = () => screen.getByRole('region', { name: BLOCK });

const figure = (label: string): string =>
  (within(block()).getByText(label).parentElement?.textContent ?? '').replace(
    /\s/g,
    ' ',
  );

const failing = () => new Response(null, { status: 502 });

describe('DwellingSheet neighbourhood block', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  it('sums up the neighbourhood between the risks and the references, with a link to its page', async () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={florealDwelling} />);

    await waitFor(() => {
      expect(figure('Maisons, prix médian')).toBe(
        'Maisons, prix médian3 960€/m²sur 65 ventes',
      );
    });
    expect(figure('Appartements, prix médian')).toBe(
      'Appartements, prix médian3 380€/m²sur 145 ventes',
    );
    expect(figure('Loyer appartement (commune)')).toBe(
      'Loyer appartement (commune)13,5€/m²charges comprises',
    );
    expect(figure('Loyer maison (commune)')).toBe(
      'Loyer maison (commune)14,9€/m²charges comprises',
    );
    const labels = await within(block()).findByRole('figure');
    expect(labels.textContent).toContain('Étiquettes énergie sur 581 DPE');
    expect(
      within(block()).getByRole('link', { name: 'Voir la fiche du quartier' }),
    ).toHaveProperty('href', 'http://localhost:3000/quartiers/310440104');
    expect(block().previousElementSibling?.id).toBe('risques');
    expect(block().nextElementSibling?.id).toBe('references');
  });

  it('keeps the block when its figures cannot be read', async () => {
    stubSheetApi({
      neighbourhood: failing(),
      prices: failing(),
      rents: failing(),
    });
    render(<DwellingSheet dwelling={florealDwelling} />);

    expect(
      await within(block()).findByText(
        'Les étiquettes énergie de ce quartier sont indisponibles pour le moment.',
      ),
    ).toBeDefined();
    expect(figure('Maisons, prix médian')).toBe(
      'Maisons, prix médian–Indisponible pour le moment',
    );
    expect(figure('Loyer appartement (commune)')).toBe(
      'Loyer appartement (commune)–Indisponible pour le moment',
    );
    expect(figure('Loyer maison (commune)')).toBe(
      'Loyer maison (commune)–Indisponible pour le moment',
    );
  });

  it('says which property type has no rent estimate in the commune', async () => {
    const rents = balmaRents('310440104');
    stubSheetApi({
      rents: {
        ...rents,
        propertyTypes: rents.propertyTypes.map((type) =>
          type.propertyType === 'apartment'
            ? { ...type, estimate: null }
            : type,
        ),
      },
    });
    render(<DwellingSheet dwelling={florealDwelling} />);

    await waitFor(() => {
      expect(figure('Loyer appartement (commune)')).toBe(
        'Loyer appartement (commune)–Aucune estimation',
      );
    });
    expect(figure('Loyer maison (commune)')).toBe(
      'Loyer maison (commune)14,9€/m²charges comprises',
    );
  });

  it('is left out, with its entry, when the address has no known neighbourhood', () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={{ ...florealDwelling, iris: null }} />);

    expect(screen.queryByRole('region', { name: /^Quartier/ })).toBeNull();
    const contents = screen.getByRole('navigation', {
      name: 'Sommaire de la fiche',
    });
    expect(
      within(contents).queryByRole('link', { name: 'Quartier' }),
    ).toBeNull();
    expect(fetch).not.toHaveBeenCalledWith(
      expect.stringMatching(/^\/neighbourhoods\//),
      expect.anything(),
    );
  });

  it('shows no individual sale: no date and no amount but medians', async () => {
    stubSheetApi();
    render(<DwellingSheet dwelling={florealDwelling} />);

    await within(block()).findByRole('figure');
    await waitFor(() => {
      expect(figure('Loyer maison (commune)')).toContain('14,9');
    });
    const content = block().cloneNode(true);
    if (!(content instanceof HTMLElement)) throw new Error('no block');
    content.querySelector('details')?.remove();
    const text = content.textContent.replace(/\s/g, ' ');
    expect(text).not.toMatch(/\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2}/);
    expect(text).not.toMatch(/\d ?€(?!\/m²)/);
    const amounts = [...text.matchAll(/([\d ,]+)€\/m²/g)].map(([, value]) =>
      (value ?? '').trim(),
    );
    expect(amounts).toEqual(['3 960', '3 380', '13,5', '14,9']);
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
    render(<DwellingSheet dwelling={florealDwelling} />);

    await waitFor(() => {
      expect(figure('Maisons, prix médian')).toBe(
        'Maisons, prix médian–Données insuffisantes',
      );
    });
    expect(figure('Appartements, prix médian')).toBe(
      'Appartements, prix médian–Données insuffisantes',
    );
  });
});
