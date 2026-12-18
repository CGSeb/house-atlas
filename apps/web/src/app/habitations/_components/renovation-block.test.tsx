import type {
  DwellingBuildingDetails,
  RenewablePotential,
} from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { BlockSource } from '../_lib/sheet-sources';
import { RenovationBlock } from './renovation-block';

const source: BlockSource = {
  title: 'Source',
  name: 'BDNB (CSTB)',
  date: undefined,
  details: ['Détail de la BDNB'],
};

const favourable: RenewablePotential = {
  solarThermal: { verdict: 'favourable' },
  probeGeothermal: { verdict: 'favourable', minorGeothermal: 'eligible' },
  aquiferGeothermal: {
    verdict: 'favourable',
    minorGeothermal: 'eligible',
    potential: 'high',
    wellSpace: true,
  },
};

const details = (
  renewablePotential: RenewablePotential | null,
  groupBuildingCount = 1,
): DwellingBuildingDetails => ({
  groupBuildingCount,
  usage: 'individualHousing',
  constructionYear: 1995,
  wallMaterials: [],
  roofMaterials: [],
  levelCount: 2,
  height: 5.2,
  dwellingCount: 1,
  renewablePotential,
  electricity: null,
  heritage: null,
  socialHousing: null,
  heatNetwork: null,
});

const ELIGIBLE = 'Déclaration simple (géothermie de minime importance)';
const DISCLAIMER =
  'Une première indication, calculée pour chaque bâtiment à partir de données nationales : elle ne remplace pas l’étude d’un professionnel.';
const ATTACHED =
  'Ces informations portent sur un ensemble de 3 bâtiments accolés.';

function renderBlock(
  renewablePotential: RenewablePotential | null,
  groupBuildingCount = 1,
): void {
  render(
    <RenovationBlock
      rnbId="29SEZFRXTAXT"
      details={details(renewablePotential, groupBuildingCount)}
      source={source}
    />,
  );
}

function card(label: string): HTMLElement {
  const item = screen.getByText(label).closest('li');
  if (item === null) throw new Error(`No card ${label}`);
  return item;
}

const cardTexts = (label: string): string[] =>
  [...(within(card(label)).getByText(label).parentElement?.children ?? [])]
    .slice(1)
    .flatMap((element) =>
      element.children.length > 0 && element.tagName === 'SPAN'
        ? [...element.children].map(({ textContent }) => textContent)
        : [element.textContent],
    )
    .filter((text) => text !== label);

const cards = (): string[] =>
  screen
    .getAllByRole('listitem')
    .map((item) => item.firstElementChild?.children[1]?.textContent ?? '');

const aquifer = (
  value: Partial<RenewablePotential['aquiferGeothermal']>,
): RenewablePotential => ({
  ...favourable,
  aquiferGeothermal: { ...favourable.aquiferGeothermal, ...value },
});

describe('RenovationBlock', () => {
  afterEach(cleanup);

  it('shows a building favourable to the three renewable energies', () => {
    renderBlock(favourable);

    expect(
      screen
        .getAllByRole('heading', { level: 3 })
        .map(({ textContent }) => textContent),
    ).toEqual(['Énergies renouvelables', 'Réseau de chaleur', 'Patrimoine']);
    expect(cards()).toEqual([
      'Solaire thermique',
      'Géothermie sur sondes',
      'Géothermie sur nappe',
    ]);
    expect(cardTexts('Solaire thermique')).toEqual([
      'Favorable',
      'Capteurs en toiture pour l’eau chaude',
    ]);
    expect(cardTexts('Géothermie sur sondes')).toEqual(['Favorable', ELIGIBLE]);
    expect(cardTexts('Géothermie sur nappe')).toEqual(['Favorable', ELIGIBLE]);
    expect(screen.getByText(DISCLAIMER)).toBeDefined();
    expect(screen.queryByText(/bâtiments accolés/)).toBeNull();
    expect(screen.getByText('Détail de la BDNB')).toBeDefined();
    expect(
      screen
        .getAllByRole('listitem')
        .map((item) =>
          item.firstElementChild?.firstElementChild?.classList.contains(
            'text-tone-energy',
          ),
        ),
    ).toEqual([true, true, true]);
    expect(
      screen
        .getAllByRole('heading', { level: 3 })
        .map(({ classList }) => classList.contains('text-tone-energy')),
    ).toEqual([true, true, true]);
  });

  it('says an aquifer lacks room for two wells, on its own line', () => {
    renderBlock({
      ...aquifer({
        verdict: 'unfavourable',
        minorGeothermal: 'expertOpinion',
        potential: 'medium',
        wellSpace: false,
      }),
      probeGeothermal: {
        verdict: 'favourable',
        minorGeothermal: 'expertOpinion',
      },
    });

    expect(cardTexts('Géothermie sur sondes')).toEqual([
      'Favorable',
      'Déclaration avec l’avis d’un expert agréé',
    ]);
    expect(cardTexts('Géothermie sur nappe')).toEqual([
      'Peu favorable',
      'Déclaration avec l’avis d’un expert agréé',
      'Pas la place pour deux puits sur la parcelle',
    ]);
  });

  it.each(['veryLow', 'low', 'none'] as const)(
    'says an aquifer of %s potential is weak',
    (potential) => {
      renderBlock({
        ...aquifer({
          verdict: 'unfavourable',
          minorGeothermal: 'ineligible',
          potential,
          wellSpace: true,
        }),
        probeGeothermal: {
          verdict: 'unfavourable',
          minorGeothermal: 'ineligible',
        },
      });

      const regime = 'Hors régime simplifié : autorisation nécessaire';
      expect(cardTexts('Géothermie sur sondes')).toEqual([
        'Peu favorable',
        regime,
      ]);
      expect(cardTexts('Géothermie sur nappe')).toEqual([
        'Peu favorable',
        regime,
        'Nappe au potentiel faible',
      ]);
    },
  );

  it('shows the reason alone when the aquifer has no regime', () => {
    renderBlock(
      aquifer({
        verdict: 'unfavourable',
        minorGeothermal: null,
        potential: 'veryHigh',
        wellSpace: false,
      }),
    );

    expect(cardTexts('Géothermie sur nappe')).toEqual([
      'Peu favorable',
      'Pas la place pour deux puits sur la parcelle',
    ]);
  });

  it.each([
    ['a high potential with room for wells', 'high', true],
    ['a high potential of unknown room', 'high', null],
    ['an unstudied potential', 'unstudied', false],
    ['no potential', null, false],
  ] as const)(
    'gives no reason for an unfavourable aquifer with %s',
    (_, potential, wellSpace) => {
      renderBlock(aquifer({ verdict: 'unfavourable', potential, wellSpace }));

      expect(cardTexts('Géothermie sur nappe')).toEqual([
        'Peu favorable',
        ELIGIBLE,
      ]);
    },
  );

  it('gives no reason for an aquifer whose potential is unknown', () => {
    renderBlock(
      aquifer({ verdict: 'unknown', potential: 'veryLow', wellSpace: false }),
    );

    expect(cardTexts('Géothermie sur nappe')).toEqual([
      'Potentiel non connu',
      ELIGIBLE,
    ]);
  });

  it('says a missing verdict, without a regime line', () => {
    renderBlock({
      solarThermal: { verdict: null },
      probeGeothermal: { verdict: null, minorGeothermal: null },
      aquiferGeothermal: {
        verdict: null,
        minorGeothermal: null,
        potential: null,
        wellSpace: null,
      },
    });

    expect(cardTexts('Solaire thermique')).toEqual([
      'Non renseigné',
      'Capteurs en toiture pour l’eau chaude',
    ]);
    expect(cardTexts('Géothermie sur sondes')).toEqual(['Non renseigné']);
    expect(cardTexts('Géothermie sur nappe')).toEqual(['Non renseigné']);
  });

  it('says when the data covers several attached buildings, without the RNB identifier', () => {
    renderBlock(favourable, 3);

    const callout = screen.getByText(ATTACHED).parentElement;
    expect(callout?.textContent).toBe(ATTACHED);
    expect(
      callout?.parentElement?.firstElementChild?.classList.contains(
        'text-tone-energy',
      ),
    ).toBe(true);
    expect(screen.queryByText(/RNB/)).toBeNull();
    expect(cards()).toHaveLength(3);
  });

  it.each([
    ['the address has no building', null, null, 'Aucun bâtiment rattaché'],
    [
      'the BDNB does not hold the building',
      '29SEZFRXTAXT',
      null,
      'Aucune donnée de la BDNB pour ce bâtiment',
    ],
  ])(
    'replaces the whole block with one message when %s',
    (_, rnbId, buildingDetails, message) => {
      render(
        <RenovationBlock
          rnbId={rnbId}
          details={buildingDetails}
          source={source}
        />,
      );

      expect(screen.getByText(message)).toBeDefined();
      expect(screen.queryAllByRole('listitem')).toEqual([]);
      expect(screen.queryByText(DISCLAIMER)).toBeNull();
      expect(screen.queryByText(ATTACHED)).toBeNull();
      expect(screen.queryAllByRole('heading', { level: 3 })).toEqual([]);
      expect(screen.getByText(message).parentElement?.textContent).toBe(
        message,
      );
      expect(screen.queryByText(/Patrimoine|Aucune protection/)).toBeNull();
    },
  );
});
