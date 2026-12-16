import type { AddressRisks } from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  balmaRisks,
  florealDwelling,
} from '../../../../test/dwelling-fixtures';
import { RisksBlock } from './risks-block';

function cardOf(risks: AddressRisks, label: string): HTMLElement {
  render(
    <RisksBlock
      address={florealDwelling.address}
      source={{
        title: 'Source',
        name: 'Géorisques',
        date: undefined,
        details: [],
      }}
      state={{ status: 'ready', risks }}
    />,
  );
  const block = screen.getByRole('region', { name: 'Risques' });
  const item = within(block).getByText(label).closest('li');
  if (item === null) throw new Error(`No card ${label}`);
  return item;
}

const alerting = (card: HTMLElement): boolean =>
  card.firstElementChild?.className.includes('bg-warning-surface') ?? false;

describe('Risk cards', () => {
  afterEach(cleanup);

  it('gives the clay card the alert color for a strong exposure', () => {
    const card = cardOf(balmaRisks, 'Argiles, à l’adresse');

    expect(alerting(card)).toBe(true);
    expect(within(card).getByText('Exposition forte')).toBeDefined();
  });

  it.each(['medium', 'low', null] as const)(
    'keeps the clay card neutral for a %s exposure',
    (clayExposure) => {
      expect(
        alerting(
          cardOf({ ...balmaRisks, clayExposure }, 'Argiles, à l’adresse'),
        ),
      ).toBe(false);
    },
  );

  it('keeps the seismic and radon cards neutral', () => {
    expect(alerting(cardOf(balmaRisks, 'Sismicité de la commune'))).toBe(false);
    cleanup();
    expect(alerting(cardOf(balmaRisks, 'Potentiel radon de la commune'))).toBe(
      false,
    );
  });
});
