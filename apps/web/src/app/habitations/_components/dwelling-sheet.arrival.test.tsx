import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Dwelling } from '@house-atlas/shared';
import { alsaceLorraine } from '../../../../test/collective-fixtures';
import {
  balmaRisks,
  florealServices,
  gerardPhilipe,
} from '../../../../test/dwelling-fixtures';
import {
  leChateauPrices,
  pathOf,
} from '../../../../test/neighbourhood-fixtures';
import { DwellingSheet } from './dwelling-sheet';

type Source = 'risks' | 'services' | 'prices';

interface SheetCase {
  label: string;
  dwelling: Dwelling;
  heading: RegExp;
  sources: Record<Source, string>;
}

const FIXTURES: Record<Source, object> = {
  risks: balmaRisks,
  services: florealServices,
  prices: leChateauPrices,
};

const CASES: readonly SheetCase[] = [
  {
    label: 'immeuble',
    dwelling: alsaceLorraine,
    heading: /43 Rue d’Alsace-Lorraine/,
    sources: {
      risks: '/habitations/31555_0224_00043/risks',
      services: '/dwellings/31555_0224_00043/services',
      prices: '/neighbourhoods/315550101/prices',
    },
  },
  {
    label: 'maison',
    dwelling: gerardPhilipe,
    heading: /9 Rue Gérard Philipe/,
    sources: {
      risks: '/habitations/31044_0390_00009/risks',
      services: '/dwellings/31044_0390_00009/services',
      prices: '/neighbourhoods/310440103/prices',
    },
  },
];

const ORDERS: readonly (readonly Source[])[] = [
  ['risks', 'services', 'prices'],
  ['risks', 'prices', 'services'],
  ['services', 'risks', 'prices'],
  ['services', 'prices', 'risks'],
  ['prices', 'risks', 'services'],
  ['prices', 'services', 'risks'],
];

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

describe.each(CASES)(
  'the $label sheet while its complementary data arrives',
  (sheetCase) => {
    afterEach(() => {
      cleanup();
      vi.unstubAllGlobals();
    });

    it.each(ORDERS.map((order): [readonly Source[]] => [order]))(
      'holds the summary until the data arrives, in any order',
      async (order) => {
        const releases = holdingApi();
        render(<DwellingSheet dwelling={sheetCase.dwelling} />);

        const summary = screen.getByRole('heading', {
          level: 1,
          name: sheetCase.heading,
        });
        expect(summary).toBeTruthy();
        expect(screen.queryByText('Argiles : exposition forte')).toBeNull();
        expect(
          within(screen.getByRole('tabpanel')).queryByText(/se vend/),
        ).toBeNull();
        expect(document.activeElement).toBe(document.body);

        for (const source of order) {
          await act(async () => {
            releases.get(sheetCase.sources[source])?.(
              Response.json(FIXTURES[source]),
            );
          });
        }

        expect(
          screen.getByRole('heading', {
            level: 1,
            name: sheetCase.heading,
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
  },
);
