import type { AddressRisks } from '@house-atlas/shared';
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

function Risks({ risks }: { risks: AddressRisks }) {
  return (
    <RisksBlock
      address={ADDRESS}
      source={SOURCE}
      building="house"
      irisName={null}
      state={{ status: 'ready', risks }}
    />
  );
}

async function show(risks: AddressRisks) {
  render(<Risks risks={risks} />);
  await screen.findByRole('heading', { name: 'Ce qu’on sait à l’adresse' });
  return screen.getByRole('region', { name: 'Risques' });
}

const folds = (block: HTMLElement): string[] =>
  within(block)
    .getAllByRole('button')
    .filter((button) => button.getAttribute('aria-expanded') !== null)
    .map((button) => button.textContent ?? '');

describe('RisksBlock columns', () => {
  beforeEach(() => stubWidth(1280));
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('shows the disasters and the plans under the drawing', async () => {
    const block = await show(BALMA);

    expect(
      within(block)
        .getAllByRole('heading', { level: 3 })
        .slice(2)
        .map(({ textContent }) => textContent),
    ).toEqual([
      '14 arrêtés de catastrophe naturelle à Balma depuis 1982',
      'Plans de prévention',
    ]);
    expect(
      within(block).getByText(
        'Un arrêté de catastrophe naturelle reconnaît qu’un événement a causé des dégâts exceptionnels dans la commune ; il permet aux sinistrés d’être indemnisés par leur assurance.',
      ),
    ).toBeDefined();
    expect(
      within(block).getByText(
        'Un plan de prévention des risques (PPR) délimite les zones exposées et y fixe des règles de construction.',
      ),
    ).toBeDefined();
  });

  it('counts the bricks and names the year of the last order', async () => {
    const block = await show(BALMA);

    expect(
      within(block)
        .getAllByRole('term')
        .map(({ textContent }) => textContent),
    ).toEqual([
      'Sécheresse',
      'Tempête',
      'PPR Hers-Mort aval, Inondation',
      'PPR Sécheresse, Mouvement de terrain, Inondation',
      'PPRT Dépôt',
    ]);
    expect(
      within(block)
        .getAllByRole('definition')
        .map(({ textContent }) => textContent),
    ).toEqual([
      '13, le dernier en 2023',
      '1, en 1982',
      'approuvé le 09/11/2007',
      'en vigueur',
      'en cours d’élaboration',
    ]);
  });

  it('titles one order in the singular and counts a long list', async () => {
    const block = await show({
      ...BALMA,
      disasters: [
        {
          label: 'Gelées exceptionnelles',
          orders: 1,
          latestPublishedOn: '1999-01-12',
        },
      ],
    });

    expect(
      within(block).getByText(
        '1 arrêté de catastrophe naturelle à Balma depuis 1982',
      ),
    ).toBeDefined();
    expect(
      within(block)
        .getAllByRole('definition')
        .map(({ textContent }) => textContent),
    ).toContain('1, en 1999');

    cleanup();
    const many = await show({
      ...BALMA,
      disasters: [
        { label: 'Inondation', orders: 34, latestPublishedOn: '2023-06-10' },
      ],
    });

    expect(
      within(many).getByText(
        '34 arrêtés de catastrophe naturelle à Balma depuis 1982',
      ),
    ).toBeDefined();
  });

  it('says so when no disaster and no plan are known', async () => {
    const block = await show(NOTHING);

    expect(
      within(block).getByText('Catastrophes naturelles à Balma'),
    ).toBeDefined();
    expect(
      within(block).getByText(
        'Aucun arrêté de catastrophe naturelle publié pour la commune',
      ),
    ).toBeDefined();
    expect(
      within(block).getByText(
        'Aucun plan de prévention des risques pour la commune',
      ),
    ).toBeDefined();
    expect(folds(block)).toEqual([]);
  });

  it('names the commune of the address label, or the neighbourhood', async () => {
    const block = await show(BALMA);

    expect(
      within(block).getByText(
        '14 arrêtés de catastrophe naturelle à Balma depuis 1982',
      ),
    ).toBeDefined();
    cleanup();
    render(
      <RisksBlock
        address={ADDRESS}
        source={SOURCE}
        building="house"
        irisName="Le Château"
        state={{ status: 'ready', risks: BALMA }}
      />,
    );
    expect(
      await screen.findByText(
        '14 arrêtés de catastrophe naturelle à Le Château depuis 1982',
      ),
    ).toBeDefined();
    cleanup();
    render(
      <RisksBlock
        address={{ ...ADDRESS, label: '18 Rue Floréal' }}
        source={SOURCE}
        building="house"
        irisName={null}
        state={{ status: 'ready', risks: BALMA }}
      />,
    );
    expect(
      await screen.findByText(
        '14 arrêtés de catastrophe naturelle dans la commune depuis 1982',
      ),
    ).toBeDefined();
  });

  it('lists the risks beyond four under "Autres risques recensés"', async () => {
    const block = await show({
      ...BALMA,
      naturalRisks: [
        { code: '11', label: 'Inondation', subtypes: ['Par une crue'] },
        { code: '12', label: 'Mouvement de terrain', subtypes: [] },
        { code: '13', label: 'Retrait-gonflement', subtypes: [] },
        { code: '14', label: 'Rupture de digue', subtypes: [] },
        { code: '15', label: 'Cavités', subtypes: ['Par effondrement'] },
      ],
      technologicalRisks: [],
    });

    expect(
      within(block).getByRole('heading', { name: 'Autres risques recensés' }),
    ).toBeDefined();
    expect(within(block).getByText('Cavités')).toBeDefined();
    expect(
      within(block).getByText(
        'Aucun risque technologique recensé pour la commune.',
      ),
    ).toBeDefined();
  });

  it('shows the empty list sentence when a single list is empty', async () => {
    const block = await show({
      ...BALMA,
      naturalRisks: [
        { code: '11', label: 'Inondation', subtypes: [] },
        { code: '12', label: 'Mouvement de terrain', subtypes: [] },
      ],
      technologicalRisks: [],
    });

    expect(
      within(block).getByRole('heading', { name: 'Risques recensés' }),
    ).toBeDefined();
    expect(
      within(block).getByText(
        'Aucun risque technologique recensé pour la commune.',
      ),
    ).toBeDefined();
  });

  it('keeps the warning, the link and the source visible on a phone', async () => {
    stubWidth(390);
    const block = await show(BALMA);

    expect(folds(block)).toEqual([
      'Catastrophes naturelles à Balma depuis 198214 arrêtés',
      'Plans de prévention3 plans',
    ]);
    expect(
      within(block).getByRole('button', {
        name: 'Catastrophes naturelles à Balma depuis 1982 14 arrêtés',
      }),
    ).toBeDefined();
    expect(
      within(block).getByText(
        'Ces informations ne remplacent pas l’état des risques obligatoire lors d’une vente ou d’une location.',
      ),
    ).toBeDefined();
    expect(
      within(block).getByRole('link', {
        name: 'Voir le rapport Géorisques de cette adresse (nouvel onglet)',
      }),
    ).toBeDefined();
  });

  it('opens each folding line on its own', async () => {
    stubWidth(390);
    const block = await show(BALMA);
    const [, plans] = folds(block);

    expect(
      within(block)
        .queryByText(
          'Un arrêté de catastrophe naturelle reconnaît qu’un événement a causé des dégâts exceptionnels dans la commune ; il permet aux sinistrés d’être indemnisés par leur assurance.',
        )
        ?.closest('[hidden]'),
    ).not.toBeNull();

    fireEvent.click(
      within(block).getByRole('button', {
        name: 'Catastrophes naturelles à Balma depuis 1982 14 arrêtés',
      }),
    );

    expect(
      within(block)
        .getByText(
          'Un arrêté de catastrophe naturelle reconnaît qu’un événement a causé des dégâts exceptionnels dans la commune ; il permet aux sinistrés d’être indemnisés par leur assurance.',
        )
        .closest('[hidden]'),
    ).toBeNull();
    expect(
      within(block)
        .queryByText(
          'Un plan de prévention des risques (PPR) délimite les zones exposées et y fixe des règles de construction.',
        )
        ?.closest('[hidden]'),
    ).not.toBeNull();
    expect(plans).toContain('Plans de prévention');
  });
});
