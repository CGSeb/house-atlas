import type {
  BuildingSocialHousing,
  DwellingBuildingDetails,
} from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BuildingBlock } from './building-block';

const NOTE =
  'Logements du parc locatif des bailleurs sociaux, selon leur déclaration au 1er janvier 2025.';
const MISSING =
  'Aucun immeuble ou groupe de logements sociaux recensé ici. Un logement social isolé n’est pas signalé.';
const ACCESSIBILITY_DETAIL = 'Aux personnes à mobilité réduite';

const details: DwellingBuildingDetails = {
  groupBuildingCount: 1,
  usage: 'collectiveHousing',
  constructionYear: 1970,
  wallMaterials: ['concrete'],
  roofMaterials: ['tile'],
  levelCount: 6,
  height: 18,
  dwellingCount: 24,
  renewablePotential: null,
  electricity: null,
  heritage: null,
  socialHousing: { dwellingCount: 12, hasAccessibleDwelling: true },
  heatNetwork: null,
};

const source = {
  title: 'Sources' as const,
  name: 'RNB, BDNB (CSTB)',
  date: undefined,
  details: [],
};

function show(
  socialHousing: BuildingSocialHousing | null,
  change: Partial<DwellingBuildingDetails> = {},
) {
  render(
    <BuildingBlock
      rnbId="1K3ZEF251TEQ"
      details={{ ...details, ...change, socialHousing }}
      permits={[]}
      parcelCount={1}
      source={source}
    />,
  );
}

function group(): HTMLElement {
  const title = screen.getByRole('heading', {
    level: 3,
    name: 'Logements sociaux',
  });
  const container = title.parentElement?.parentElement;
  if (container == null) throw new Error('No social housing group');
  return container;
}

function card(label: string): HTMLElement {
  const item = within(group()).getByText(label).closest('li');
  if (item === null) throw new Error(`No card ${label}`);
  return item;
}

const cardTexts = (label: string): string[] =>
  [...card(label).querySelectorAll('span')]
    .slice(1)
    .map(({ textContent }) => textContent);

const closingHeadings = (): string[] =>
  screen
    .getAllByRole('heading', { level: 3 })
    .slice(-2)
    .map(({ textContent }) => textContent);

const hasBuildingTone = (): boolean =>
  screen
    .getByRole('heading', { level: 3, name: 'Logements sociaux' })
    .classList.contains('text-tone-building');

describe('BuildingBlock social housing', () => {
  afterEach(cleanup);

  it('ends the block with the number and the accessibility, then the note', () => {
    show({ dwellingCount: 12, hasAccessibleDwelling: true });

    expect(closingHeadings()).toEqual([
      'Logements sociaux',
      'Autorisations d’urbanisme',
    ]);
    expect(hasBuildingTone()).toBe(true);
    const labels = within(group())
      .getAllByRole('listitem')
      .map((item) => item.firstElementChild?.children[1]?.textContent);
    expect(labels).toEqual(['Nombre', 'Accessibilité']);
    expect(cardTexts('Nombre')).toEqual([
      'Nombre',
      '12 logements sociaux',
      'Sur les 24 logements recensés',
    ]);
    expect(cardTexts('Accessibilité')).toEqual([
      'Accessibilité',
      'Au moins un logement accessible',
      ACCESSIBILITY_DETAIL,
    ]);
    expect(within(group()).getByText(NOTE).className).toContain('text-muted');
    expect(screen.queryByText(MISSING)).toBeNull();
  });

  it('writes large counts with the thousands separator', () => {
    show(
      { dwellingCount: 1200, hasAccessibleDwelling: true },
      { dwellingCount: 1500 },
    );

    expect(cardTexts('Nombre')).toEqual([
      'Nombre',
      '1\u202f200 logements sociaux',
      'Sur les 1\u202f500 logements recensés',
    ]);
  });

  it('says every dwelling is social and none is reported accessible', () => {
    show({ dwellingCount: 24, hasAccessibleDwelling: false });

    expect(cardTexts('Nombre')).toEqual([
      'Nombre',
      '24 logements sociaux',
      'Tous les logements recensés',
    ]);
    expect(cardTexts('Accessibilité')).toEqual([
      'Accessibilité',
      'Aucun logement accessible signalé',
      ACCESSIBILITY_DETAIL,
    ]);
  });

  it.each([
    ['a count above the total', { dwellingCount: 10 }],
    ['an unknown total', { dwellingCount: null }],
  ])('gives no detail for %s', (_case, change) => {
    show({ dwellingCount: 12, hasAccessibleDwelling: true }, change);

    expect(cardTexts('Nombre')).toEqual(['Nombre', '12 logements sociaux']);
    expect(screen.queryByText(/logements recensés/)).toBeNull();
  });

  it('says an unknown accessibility', () => {
    show({ dwellingCount: 12, hasAccessibleDwelling: null });

    expect(cardTexts('Accessibilité')).toEqual([
      'Accessibilité',
      'Non renseignée',
      ACCESSIBILITY_DETAIL,
    ]);
  });

  it('says no social housing is listed, without cards nor note', () => {
    show(null);

    expect(closingHeadings()).toEqual([
      'Logements sociaux',
      'Autorisations d’urbanisme',
    ]);
    expect(hasBuildingTone()).toBe(true);
    const title = screen.getByRole('heading', { name: 'Logements sociaux' });
    expect(title.nextElementSibling?.textContent).toBe(MISSING);
    expect(screen.queryByText('Nombre')).toBeNull();
    expect(screen.queryByText('Accessibilité')).toBeNull();
    expect(screen.queryByText(NOTE)).toBeNull();
    expect(screen.queryByText(/n’a pas de logement social/)).toBeNull();
  });

  it('keeps one callout for a group of attached buildings', () => {
    show(
      { dwellingCount: 12, hasAccessibleDwelling: true },
      { groupBuildingCount: 3 },
    );

    expect(
      screen.getAllByText(
        'Ces informations portent sur un ensemble de 3 bâtiments accolés.',
      ),
    ).toHaveLength(1);
    expect(screen.getAllByRole('heading', { level: 3 })[0]?.textContent).toBe(
      'Construction',
    );
    expect(cardTexts('Nombre')[1]).toBe('12 logements sociaux');
  });

  it.each([
    ['no building', null, 'Aucun bâtiment rattaché'],
    [
      'no BDNB data',
      '2187F2EJQ6RM',
      'Aucune donnée de la BDNB pour ce bâtiment',
    ],
  ])('shows no social housing group with %s', (_case, rnbId, message) => {
    render(
      <BuildingBlock
        rnbId={rnbId}
        details={null}
        permits={[]}
        parcelCount={1}
        source={source}
      />,
    );

    expect(screen.getByText(message)).toBeDefined();
    expect(
      screen.queryByRole('heading', { name: 'Logements sociaux' }),
    ).toBeNull();
    expect(screen.queryByText(/logements? sociaux|logement social/)).toBeNull();
  });
});
