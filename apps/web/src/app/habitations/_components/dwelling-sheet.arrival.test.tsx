import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { alsaceLorraine } from '../../../../test/collective-fixtures';
import {
  balmaRisks,
  florealServices,
} from '../../../../test/dwelling-fixtures';
import {
  leChateauPrices,
  pathOf,
} from '../../../../test/neighbourhood-fixtures';
import { DwellingSheet } from './dwelling-sheet';

const SOURCES = {
  risks: '/habitations/31555_0224_00043/risks',
  services: '/dwellings/31555_0224_00043/services',
  prices: '/neighbourhoods/315550101/prices',
} as const;

type Source = keyof typeof SOURCES;

const FIXTURES: Record<Source, object> = {
  risks: balmaRisks,
  services: florealServices,
  prices: leChateauPrices,
};

function holdingApi(): Map<string, (response: Response) => void> {
  const releases = new Map<string, (response: Response) => void>();
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>((input) => {
      const path = pathOf(input);
      return new Promise<Response>((resolve) => {
        releases.set(path, resolve);
      });
    }),
  );
  return releases;
}

const ORDERS: readonly (readonly Source[])[] = [
  ['risks', 'services', 'prices'],
  ['risks', 'prices', 'services'],
  ['services', 'risks', 'prices'],
  ['services', 'prices', 'risks'],
  ['prices', 'risks', 'services'],
  ['prices', 'services', 'risks'],
];

describe('the sheet while its complementary data arrives', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it.each(ORDERS.map((order): [readonly Source[]] => [order]))(
    'holds the summary until the data arrives, in any order',
    async (order) => {
      const releases = holdingApi();
      render(<DwellingSheet dwelling={alsaceLorraine} />);

      const summary = screen.getByRole('heading', {
        level: 1,
        name: /43 Rue d’Alsace-Lorraine/,
      });
      expect(summary).toBeTruthy();
      expect(screen.queryByText('Argiles : exposition forte')).toBeNull();
      expect(
        within(screen.getByRole('tabpanel')).queryByText(/se vend/),
      ).toBeNull();
      expect(document.activeElement).toBe(document.body);

      for (const source of order) {
        await act(async () => {
          releases.get(SOURCES[source])?.(Response.json(FIXTURES[source]));
        });
      }

      expect(
        screen.getByRole('heading', {
          level: 1,
          name: /43 Rue d’Alsace-Lorraine/,
        }),
      ).toBeTruthy();
      expect(summary).toBeTruthy();
      expect(
        screen.getByRole('heading', { name: 'À savoir d’abord' }),
      ).toBeTruthy();
      expect(
        within(screen.getByRole('tabpanel')).getByText(/se vend/),
      ).toBeTruthy();
      expect(document.activeElement).toBe(document.body);
    },
  );
});
