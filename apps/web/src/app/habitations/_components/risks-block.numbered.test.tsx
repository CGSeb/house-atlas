import type { AddressRisks } from '@house-atlas/shared';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ADDRESS,
  BALMA,
  SOURCE,
  stubWidth,
} from '../../../../test/risks-fixtures';
import { RisksBlock } from './risks-block';

async function show(risks: AddressRisks) {
  const { rerender } = render(
    <RisksBlock
      address={ADDRESS}
      source={SOURCE}
      building="house"
      irisName={null}
      state={{ status: 'ready', risks }}
    />,
  );
  await screen.findByRole('heading', { name: 'Ce qu’on sait à l’adresse' });
  return { block: screen.getByRole('region', { name: 'Risques' }), rerender };
}

const legends = (block: HTMLElement): string[] =>
  within(block)
    .getAllByRole('button')
    .filter((button) => button.getAttribute('aria-pressed') !== null)
    .map(({ textContent }) => textContent ?? '');

describe('RisksBlock numbered legends', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    stubWidth(1280);
  });

  it('orders the commune legends: listed risks, then radon, then seismicity', async () => {
    const { block } = await show(BALMA);

    expect(legends(block)).toEqual([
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

  it('keeps the fifth listed risk under « Autres risques recensés »', async () => {
    const { block } = await show({
      ...BALMA,
      naturalRisks: [
        ...BALMA.naturalRisks,
        { code: '15', label: 'Cavités', subtypes: [] },
        { code: '13', label: 'Affaissement de terrains', subtypes: [] },
      ],
    });

    expect(legends(block).filter((text) => /^[4-7] /.test(text))).toEqual([
      '4 Inondation Risque recensé',
      '5 Mouvement de terrain Risque recensé',
      '6 Cavités Risque recensé',
      '7 Affaissement de terrains Risque recensé',
    ]);
    expect(
      within(block).getByRole('heading', { name: 'Autres risques recensés' }),
    ).toBeDefined();
    expect(within(block).getByText('Rupture de barrage')).toBeDefined();
  });

  it('puts a numbered pastille on each drawing element and chooses its row', async () => {
    const { block } = await show(BALMA);

    const pastille = within(block).getByText('5', { selector: 'button' });
    expect(pastille.tabIndex).toBe(-1);
    expect(pastille.closest('[aria-hidden="true"]')).not.toBeNull();
    fireEvent.click(pastille);

    expect(
      within(block)
        .getByRole('button', { name: /^5 Mouvement de terrain/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(screen.getByRole('status').textContent).toBe(
      'Mouvement de terrain : Risque recensé',
    );
  });

  it('chooses a row from the keyboard, keeping the focus on it', async () => {
    const { block } = await show(BALMA);

    const row = within(block).getByRole('button', { name: /^8 Sismicité/ });
    row.focus();
    fireEvent.click(document.activeElement ?? document.body);

    expect(document.activeElement).toBe(row);
    expect(row.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('status').textContent).toBe(
      'Sismicité : Zone 1, très faible',
    );
  });

  it('shows the noise explanation of the chosen legend', async () => {
    const { block } = await show(BALMA);

    fireEvent.click(
      within(block).getByRole('button', { name: /^2 Bruit routier/ }),
    );
    expect(
      within(block).getByText(
        'Le Lden est le niveau sonore moyen sur 24 h, pondéré A. Les cartes de bruit ne couvrent que les grandes infrastructures de transport : une adresse hors zone n’est pas pour autant silencieuse.',
      ),
    ).toBeDefined();

    fireEvent.click(
      within(block).getByRole('button', { name: /^3 Bruit ferroviaire/ }),
    );
    expect(
      within(block).getByText(
        'Le Lden est le niveau sonore moyen sur 24 h, pondéré A. Les cartes de bruit ne couvrent que les grandes infrastructures de transport : une adresse hors zone n’est pas pour autant silencieuse.',
      ),
    ).toBeDefined();
  });

  it('shows one explanation at a time', async () => {
    const { block } = await show(BALMA);

    fireEvent.click(
      within(block).getByRole('button', { name: /^4 Inondation/ }),
    );
    expect(
      within(block).getByText(
        'Par une crue à débordement lent de cours d’eau, par remontées de nappes naturelles. Risque recensé pour la commune. Cette source ne dit pas s’il concerne l’adresse.',
      ),
    ).toBeDefined();
    fireEvent.click(within(block).getByRole('button', { name: /^1 Argiles/ }));
    expect(
      within(block).queryByText(
        'Par une crue à débordement lent de cours d’eau, par remontées de nappes naturelles. Risque recensé pour la commune. Cette source ne dit pas s’il concerne l’adresse.',
      ),
    ).toBeNull();
    expect(
      within(block).getByText(
        'Un sol argileux gonfle quand il est humide et se rétracte quand il sèche, ce qui peut fissurer les maisons.',
      ),
    ).toBeDefined();
  });

  it('keeps the choice across the 960 px line', async () => {
    const resize = stubWidth(1280);
    const { block } = await show(BALMA);
    fireEvent.click(
      within(block).getByRole('button', { name: /^8 Sismicité/ }),
    );

    resize(390);
    expect(
      within(block)
        .getByRole('button', { name: /^8 Sismicité/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');

    resize(1280);
    expect(
      within(block)
        .getByRole('button', { name: /^8 Sismicité/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('returns to the clay legend when the chosen one disappears', async () => {
    const { rerender } = await show(BALMA);
    fireEvent.click(
      screen.getByRole('button', { name: /^6 Rupture de barrage/ }),
    );

    rerender(
      <RisksBlock
        address={ADDRESS}
        source={SOURCE}
        building="house"
        irisName={null}
        state={{
          status: 'ready',
          risks: { ...BALMA, technologicalRisks: [] },
        }}
      />,
    );

    expect(screen.queryByRole('button', { name: /^6 Rupture/ })).toBeNull();
    expect(
      screen
        .getByRole('button', { name: /^1 Argiles/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
  });
});
