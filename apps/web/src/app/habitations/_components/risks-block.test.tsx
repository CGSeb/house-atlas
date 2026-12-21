import type { AddressRisks } from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ADDRESS,
  BALMA,
  NOTHING,
  SOURCE,
  stubWidth,
} from '../../../../test/risks-fixtures';
import { useAddressRisks } from '../_lib/use-address-risks';
import { RisksBlock } from './risks-block';

function Risks({
  state,
  address = ADDRESS,
}: {
  state?: Parameters<typeof RisksBlock>[0]['state'];
  address?: typeof ADDRESS;
}) {
  const fetched = useAddressRisks(address.id);
  return (
    <RisksBlock
      address={address}
      source={SOURCE}
      building="house"
      irisName={null}
      state={state ?? fetched}
    />
  );
}

function answering(response: Response) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

async function show(risks: AddressRisks) {
  answering(Response.json(risks));
  const { container } = render(<Risks />);
  await screen.findByRole('heading', { name: 'Ce qu’on sait à l’adresse' });
  return { block: screen.getByRole('region', { name: 'Risques' }), container };
}

const legends = (block: HTMLElement): string[] =>
  within(block)
    .getAllByRole('button')
    .map(({ textContent }) => textContent ?? '');

describe('RisksBlock', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    stubWidth(1280);
  });

  it('reads the risks of the address, behind a loading message', async () => {
    const fetchMock = answering(Response.json(BALMA));

    render(<Risks />);

    expect(screen.getByText('Chargement des risques…')).toBeDefined();
    await screen.findByRole('heading', {
      name: 'Ce qu’on sait pour la commune',
    });
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      '/habitations/31044_0329_00018/risks',
    );
  });

  it('groups the legends under the two scales, in real text', async () => {
    const { block } = await show(BALMA);

    expect(
      within(block)
        .getAllByRole('heading', { level: 3 })
        .slice(0, 2)
        .map(({ textContent }) => textContent),
    ).toEqual(['Ce qu’on sait à l’adresse', 'Ce qu’on sait pour la commune']);
  });

  it('opens the clay legend and shows the drawing without a building', async () => {
    const { block, container } = await show({
      ...BALMA,
      clayExposure: null,
    });

    expect(container.querySelector('[data-drawing=scenery]')).not.toBeNull();
    const clay = within(block)
      .getAllByRole('button')
      .find((button) => button.textContent?.startsWith('Argiles'));
    expect(clay?.getAttribute('aria-pressed')).toBe('true');
    expect(
      within(block).getByText(
        'Aucune zone d’exposition cartographiée à l’adresse. Un sol argileux gonfle quand il est humide et se rétracte quand il sèche, ce qui peut fissurer les maisons.',
      ),
    ).toBeDefined();
  });

  it.each([
    ['high', true],
    ['medium', true],
    ['low', false],
    [null, false],
  ] as const)(
    'cracks the clay for a %s exposure',
    async (exposure, cracked) => {
      const { container } = await show({ ...BALMA, clayExposure: exposure });

      const cracks = container.querySelectorAll('[data-part=cracks]');
      expect(cracks.length > 0).toBe(cracked);
    },
  );

  it('orders the commune legends: listed risks, then radon, then seismicity', async () => {
    const { block } = await show(BALMA);

    expect(legends(block)).toEqual([
      'Argiles Exposition forte',
      'Inondation Risque recensé',
      'Mouvement de terrain Risque recensé',
      'Rupture de barrage Risque recensé',
      'Radon 2, faible avec des facteurs aggravants',
      'Sismicité Zone 1, très faible',
    ]);
  });

  it('explains a listed risk by its subtypes and the commune scale', async () => {
    const { block } = await show(BALMA);

    const inondation = within(block)
      .getAllByRole('button')
      .find((button) => button.textContent?.startsWith('Inondation'));
    inondation?.click();

    expect(
      await within(block).findByText(
        'Par une crue à débordement lent de cours d’eau, par remontées de nappes naturelles. Risque recensé pour la commune. Cette source ne dit pas s’il concerne l’adresse.',
      ),
    ).toBeDefined();
  });

  it('shows a single "Aucun" legend when no risk is listed', async () => {
    const { block } = await show(NOTHING);

    expect(legends(block)).toEqual([
      'Argiles Aucune zone cartographiée',
      'Risques recensés Aucun',
      'Radon Non renseigné',
      'Sismicité Non renseignée',
    ]);
    within(block)
      .getAllByRole('button')
      .find((button) => button.textContent?.startsWith('Risques recensés'))
      ?.click();

    expect(
      await within(block).findByText(
        'Aucun risque naturel recensé pour la commune. Aucun risque technologique recensé pour la commune.',
      ),
    ).toBeDefined();
  });

  it.each([
    [1, 'Zone 1, très faible'],
    [5, 'Zone 5, forte'],
    [null, 'Non renseignée'],
  ] as const)('names the seismic zone %s', async (seismicZone, value) => {
    const { block } = await show({ ...BALMA, seismicZone });

    expect(
      within(block)
        .getAllByRole('button')
        .some((button) => button.textContent === `Sismicité ${value}`),
    ).toBe(true);
  });

  it.each([
    [1, '1, faible'],
    [2, '2, faible avec des facteurs aggravants'],
    [3, '3, significatif'],
    [null, 'Non renseigné'],
  ] as const)('names the radon class %s', async (radonClass, value) => {
    const { block } = await show({ ...BALMA, radonClass });

    expect(
      within(block)
        .getAllByRole('button')
        .some((button) => button.textContent === `Radon ${value}`),
    ).toBe(true);
  });

  it('explains the radon class 2 before the current sentence', async () => {
    const { block } = await show({ ...BALMA, radonClass: 2 });

    within(block)
      .getAllByRole('button')
      .find((button) => button.textContent?.startsWith('Radon'))
      ?.click();

    expect(
      await within(block).findByText(
        'Potentiel faible, avec des facteurs qui peuvent faciliter son arrivée dans les bâtiments. Le radon est un gaz radioactif naturel qui sort du sol et peut s’accumuler dans les bâtiments.',
      ),
    ).toBeDefined();
  });

  it('never colours a legend by the severity', async () => {
    const { block } = await show({ ...BALMA, clayExposure: 'high' });
    const coloured = within(block)
      .getAllByRole('button')
      .filter((button) => button.className.includes('warning'));

    expect(coloured).toHaveLength(0);
  });

  it('says when the risks cannot be read, with no drawing', async () => {
    answering(new Response(null, { status: 502 }));

    const { container } = render(<Risks />);
    const block = screen.getByRole('region', { name: 'Risques' });

    expect(
      await within(block).findByText(
        'Les risques de cette adresse sont indisponibles pour le moment.',
      ),
    ).toBeDefined();
    expect(container.querySelector('[data-drawing=scenery]')).toBeNull();
    expect(within(block).queryByRole('button')).toBeNull();
    expect(within(block).getByText(SOURCE.details.join(' '))).toBeDefined();
  });

  it('opens the Géorisques report of the address in a new tab', async () => {
    const { block } = await show(BALMA);
    const link = within(block).getByRole('link', {
      name: 'Voir le rapport Géorisques de cette adresse (nouvel onglet)',
    });

    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    const url = new URL(link.getAttribute('href') ?? '');
    expect(`${url.origin}${url.pathname}`).toBe(
      'https://www.georisques.gouv.fr/mes-risques/connaitre-les-risques-pres-de-chez-moi/rapport2',
    );
    expect(Object.fromEntries(url.searchParams)).toEqual({
      typeForm: 'adresse',
      codeInsee: '31044',
      lon: '1.49534',
      lat: '43.61425',
      adresse: '18 Rue Floréal, 31130 Balma',
    });
  });
});
