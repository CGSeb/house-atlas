import type { Dwelling } from '@house-atlas/shared';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
  waitFor,
} from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import {
  florealDwelling,
  florealServices,
  withoutDiagnosis,
  balmaRisks,
  stubSheetApi,
  type SheetAnswers,
} from '../../../../test/dwelling-fixtures';
import { leChateauPrices } from '../../../../test/neighbourhood-fixtures';
import { DwellingSheet } from './dwelling-sheet';

function show(
  dwelling: Dwelling = florealDwelling,
  answers: SheetAnswers = {},
) {
  stubSheetApi(answers);
  render(<DwellingSheet dwelling={dwelling} />);
  return within(screen.getByRole('tabpanel'));
}
const choose = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }));
const title = (name: string) => screen.getByRole('heading', { name, level: 3 });
const failure = () => new Response(null, { status: 502 });
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

it.each([
  ['high', 'forte', true],
  ['medium', 'moyenne', true],
  ['low', 'faible', false],
  [null, null, false],
] as const)(
  'shows exposure %s and cracks only where appropriate',
  async (clayExposure, label, cracks) => {
    const panel = show(florealDwelling, {
      risks: { ...balmaRisks, clayExposure },
    });
    choose('Le sol');
    expect(title('Chargement…')).toBeDefined();
    expect(
      await panel.findByRole('heading', {
        name: label
          ? 'Argiles, exposition ' + label
          : 'Argiles, aucune zone cartographiée',
      }),
    ).toBeDefined();
    expect(Boolean(document.querySelector('[data-part=cracks]'))).toBe(cracks);
    expect(Boolean(panel.queryByText(/^Le sol gonfle/))).toBe(label !== null);
    expect(panel.getByText(/^Source : Géorisques/)).toBeDefined();
    expect(panel.getByRole('link', { name: /Risques/ })).toHaveProperty(
      'hash',
      '#risques',
    );
  },
);

it('reads the closest stop and local amenities, limiting the list to three lines', async () => {
  if (!florealServices.stop) throw new Error('Missing stop');
  const nearby = (distance: number) => ({
    nearest: { distance, name: null, sector: null },
    withinOneKm: 1,
  });
  const panel = show(florealDwelling, {
    services: {
      ...florealServices,
      amenities: {
        ...florealServices.amenities,
        generalPractitioner: nearby(240),
        bakery: nearby(490),
      },
      stop: {
        ...florealServices.stop,
        lines: [
          { name: 'A', mode: 'metro' },
          ...['72', '83', '84', '85', '86', '87'].map((name) => ({
            mode: 'bus' as const,
            name,
          })),
        ],
      },
    },
  });
  choose('La rue');
  expect(title('Chargement…')).toBeDefined();
  expect(
    await panel.findByRole('heading', { name: 'Métro, bus à 230 m' }),
  ).toBeDefined();
  expect(
    panel.getByText(
      'Arrêt Mapad, lignes A, 72, 83 et 4 autres. Médecin à 240 m, boulangerie à 490 m, à vol d’oiseau.',
    ),
  ).toBeDefined();
  expect(document.querySelector('[data-drawing=stop-sign]')?.textContent).toBe(
    'A',
  );
  expect(
    panel.getByText(
      'Sources : Tisséo, BPE (Insee), données récupérées le 19/11/2026',
    ),
  ).toBeDefined();
  expect(panel.getByRole('link', { name: /Services/ })).toHaveProperty(
    'hash',
    '#services',
  );
});

it('leaves the sign empty when there is no stop', async () => {
  const panel = show(florealDwelling, {
    services: { ...florealServices, stop: null },
  });
  choose('La rue');
  expect(
    await panel.findByRole('heading', {
      name: 'Aucun arrêt Tisséo à moins de 5 km',
    }),
  ).toBeDefined();
  expect(document.querySelector('[data-drawing=stop-sign]')?.textContent).toBe(
    '',
  );
});

it.each(['La rue', 'Le sol'])(
  'shows %s unavailable without replacing the other markers',
  async (name) => {
    const panel = show(florealDwelling, {
      risks: failure(),
      services: failure(),
    });
    choose(name);
    expect(
      await panel.findByRole('heading', {
        name: 'Indisponible pour le moment',
      }),
    ).toBeDefined();
    expect(panel.queryByText(/Le sol gonfle|Arrêt Mapad/)).toBeNull();
    choose('Dedans');
    expect(title('79 m², étiquette D')).toBeDefined();
  },
);

it.each([
  [florealDwelling, 'le quartier'],
  [withoutDiagnosis, 'la commune'],
] as const)('shares prices with Quartier for %s', async (dwelling, place) => {
  const panel = show(dwelling);
  expect(panel.queryByText(/se vend/)).toBeNull();
  expect(
    await panel.findByText(
      `Dans ${place}, une maison se vend 3 960 € le m² (médiane de 65 ventes, DVF 2021-2025).`,
    ),
  ).toBeDefined();
  fireEvent.click(screen.getByRole('tab', { name: 'Quartier' }));
  expect(
    vi
      .mocked(fetch)
      .mock.calls.filter(
        ([url]) => typeof url === 'string' && url.endsWith('/prices'),
      ),
  ).toHaveLength(1);
});

it.each(['error', 'insufficient'])('omits prices for %s', async (reason) => {
  const dwelling = florealDwelling;
  const prices =
    reason === 'error'
      ? failure()
      : {
          ...leChateauPrices,
          propertyTypes: leChateauPrices.propertyTypes.map((type) => ({
            ...type,
            price: null,
          })),
        };
  const panel = show(dwelling, { prices });
  const block = within(
    screen.getByRole('region', {
      name: 'Quartier : Le Château',
      hidden: true,
    }),
  );
  await waitFor(() =>
    expect(
      block.getAllByText(
        reason === 'error'
          ? 'Indisponible pour le moment'
          : 'Données insuffisantes',
      ).length,
    ).toBeGreaterThan(0),
  );
  expect(panel.queryByText(/se vend/)).toBeNull();
});
it('makes no price request without a neighbourhood', () => {
  const panel = show({ ...florealDwelling, iris: null });
  expect(
    vi
      .mocked(fetch)
      .mock.calls.some(
        ([url]) => typeof url === 'string' && url.endsWith('/prices'),
      ),
  ).toBe(false);
  expect(panel.queryByText(/se vend/)).toBeNull();
});
it('shows just one bus line without missing amenities', async () => {
  const panel = show();
  choose('La rue');
  expect(await panel.findByText('Arrêt Mapad, ligne 72.')).toBeDefined();
});
