import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ADDRESS,
  BALMA,
  NOTHING,
  SOURCE,
  stubWidth,
} from '../../../../test/risks-fixtures';
import { RisksBlock } from './risks-block';

async function show(risks = BALMA) {
  render(
    <RisksBlock
      address={ADDRESS}
      source={SOURCE}
      building="house"
      irisName={null}
      state={{ status: 'ready', risks }}
    />,
  );
  await screen.findByRole('heading', { name: 'Ce qu’on sait à l’adresse' });
  return screen.getByRole('region', { name: 'Risques' });
}

const rows = (block: HTMLElement): string[] =>
  within(block)
    .getAllByRole('button')
    .filter((button) => button.getAttribute('aria-pressed') !== null)
    .map((button) => button.textContent ?? '');

describe('RisksBlock on a phone', () => {
  beforeEach(() => stubWidth(390));
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('cuts the numbered list by the two scales', async () => {
    const block = await show();

    expect(
      within(block)
        .getAllByRole('heading', { level: 3 })
        .map(({ textContent }) => textContent)
        .slice(0, 2),
    ).toEqual(['Ce qu’on sait à l’adresse', 'Ce qu’on sait pour la commune']);
    expect(rows(block)).toEqual([
      '1 Argiles Exposition forte',
      '2 Bruit routier 65 à 70 dB',
      '3 Bruit ferroviaire plus de 75 dB',
      '4 Inondation Risque recensé',
      '5 Mouvement de terrain Risque recensé',
      '6 Rupture de barrage Risque recensé',
      '7 Radon 2, faible avec des facteurs aggravants',
      '8 Sismicité Zone 1, très faible',
    ]);
  });

  it('reveals the explanation in the chosen line', async () => {
    const block = await show();

    fireEvent.click(within(block).getByRole('button', { name: /^6 / }));

    expect(
      within(block).getByText(
        'Risque recensé pour la commune. Cette source ne dit pas s’il concerne l’adresse.',
      ),
    ).toBeDefined();
    fireEvent.click(within(block).getByRole('button', { name: /^1 / }));
    expect(
      within(block).getByText(
        'Un sol argileux gonfle quand il est humide et se rétracte quand il sèche, ce qui peut fissurer les maisons.',
      ),
    ).toBeDefined();
  });

  it('keeps the pastilles out of the tab order and the drawing hidden', async () => {
    const { container } = render(
      <RisksBlock
        address={ADDRESS}
        source={SOURCE}
        building="house"
        irisName={null}
        state={{ status: 'ready', risks: NOTHING }}
      />,
    );
    await screen.findByRole('heading', { name: 'Ce qu’on sait à l’adresse' });

    const drawing = container.querySelector('[data-drawing=scenery]');
    expect(drawing?.getAttribute('aria-hidden')).toBe('true');
    const pastilles = Array.from(container.querySelectorAll('button')).filter(
      (button) =>
        button.hasAttribute('tabindex') &&
        button.getAttribute('tabindex') === '-1',
    );
    expect(pastilles.length).toBeGreaterThan(0);
    for (const pastille of pastilles) {
      expect(pastille.closest('[aria-hidden=true]')).not.toBeNull();
    }
  });
});
