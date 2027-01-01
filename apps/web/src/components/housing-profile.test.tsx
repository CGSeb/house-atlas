import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { Neighbourhood } from '@house-atlas/shared';
import { HousingProfile, type HousingSubject } from './housing-profile';

type Housing = Neighbourhood['housing'];

const available: Extract<Housing, { status: 'available' }> = {
  status: 'available',
  reliable: true,
  dwellings: 1614,
  mainResidences: 1431,
  uses: { main: 1431, secondary: 121, vacant: 62 },
  types: { houses: 388, apartments: 1226, others: 0 },
  occupancies: {
    owners: 502,
    unfurnishedPrivateTenants: 391,
    socialTenants: 312,
    furnishedTenants: 141,
    freeOccupants: 85,
  },
  rooms: { one: 301, two: 418, three: 389, four: 216, fiveOrMore: 107 },
  constructionPeriods: [
    { from: null, to: 1918, count: 42 },
    { from: 1919, to: 1945, count: 98 },
    { from: 1946, to: 1970, count: 211 },
    { from: 1971, to: 1990, count: 392 },
    { from: 1991, to: 2005, count: 401 },
    { from: 2006, to: 2020, count: 287 },
  ],
};

const block = (subject: HousingSubject = 'neighbourhood'): HTMLElement =>
  screen.getByRole('region', {
    name:
      subject === 'neighbourhood'
        ? 'Logements du quartier'
        : 'Logements de la commune',
  });

const zeroedPeriods: Extract<
  Housing,
  { status: 'available' }
>['constructionPeriods'] = [
  { from: null, to: 1918, count: 0 },
  { from: 1919, to: 1945, count: 0 },
  { from: 1946, to: 1970, count: 0 },
  { from: 1971, to: 1990, count: 0 },
  { from: 1991, to: 2005, count: 0 },
  { from: 2006, to: 2020, count: 0 },
];

const chart = (title: string): HTMLElement => {
  const heading = within(block()).getByRole('heading', {
    level: 3,
    name: new RegExp(`^${title}`),
  });
  if (heading.parentElement === null) throw new Error(`no chart for ${title}`);
  return heading.parentElement;
};

const rows = (title: string): string[] =>
  within(chart(title))
    .getAllByRole('listitem')
    .map(({ textContent }) => textContent ?? '');

describe('HousingProfile', () => {
  afterEach(cleanup);

  it('reads the total of the neighbourhood, then the five distributions in order', () => {
    render(<HousingProfile housing={available} subject="neighbourhood" />);

    expect(block().id).toBe('logements');
    expect(block().textContent).toContain(
      'Environ 1 614 logements, dont 1 431 résidences principales, c’est-à-dire habitées toute l’année.',
    );
    expect(
      within(block())
        .getAllByRole('heading', { level: 3 })
        .map(({ textContent }) => textContent),
    ).toEqual([
      'Type de logement (sur 1 614 logements)',
      'Utilisation (sur 1 614 logements)',
      'Occupation (sur 1 431 résidences principales)',
      'Nombre de pièces (sur 1 431 résidences principales)',
      'Période de construction (sur 1 431 résidences principales construites avant 2021)',
    ]);
    expect(rows('Type de logement')).toEqual([
      'Maisons388 (24 %)',
      'Appartements1 226 (76 %)',
    ]);
    expect(rows('Utilisation')).toEqual([
      'Résidences principales1 431 (89 %)',
      'Résidences secondaires ou occasionnelles121 (7 %)',
      'Logements vacants62 (4 %)',
    ]);
    expect(rows('Occupation')).toEqual([
      'Propriétaires502 (35 %)',
      'Locataires du privé, non meublé391 (27 %)',
      'Locataires HLM, non meublé312 (22 %)',
      'Locataires en meublé141 (10 %)',
      'Logés gratuitement85 (6 %)',
    ]);
    expect(rows('Nombre de pièces')).toEqual([
      '1 pièce301 (21 %)',
      '2 pièces418 (29 %)',
      '3 pièces389 (27 %)',
      '4 pièces216 (15 %)',
      '5 pièces ou plus107 (7 %)',
    ]);
    expect(rows('Période de construction')).toEqual([
      'Avant 191942 (3 %)',
      '1919 à 194598 (7 %)',
      '1946 à 1970211 (15 %)',
      '1971 à 1990392 (27 %)',
      '1991 à 2005401 (28 %)',
      '2006 à 2020287 (20 %)',
    ]);
    expect(block().textContent).toContain(
      'Source : Insee, recensement de la population 2023. Les chiffres sont des estimations arrondies.',
    );
  });

  it('keeps « Autres » once it counts something, and omits it at zero', () => {
    render(
      <HousingProfile
        housing={{
          ...available,
          status: 'available',
          types: { houses: 388, apartments: 1226, others: 12 },
        }}
        subject="neighbourhood"
      />,
    );

    expect(rows('Type de logement')).toEqual([
      'Maisons388 (24 %)',
      'Appartements1 226 (75 %)',
      'Autres12 (1 %)',
    ]);
  });

  it('keeps the construction title when no main residence was built before 2021', () => {
    render(
      <HousingProfile
        housing={{
          ...available,
          status: 'available',
          constructionPeriods: zeroedPeriods,
        }}
        subject="neighbourhood"
      />,
    );

    expect(
      within(block()).getByRole('heading', {
        level: 3,
        name: /^Période de construction/,
      }),
    ).toBeDefined();
    expect(block().textContent).toContain(
      'Aucune résidence principale construite avant 2021.',
    );
  });

  it('warns when the estimate of the neighbourhood is less precise', () => {
    render(
      <HousingProfile
        housing={{ ...available, status: 'available', reliable: false }}
        subject="neighbourhood"
      />,
    );

    expect(block().textContent).toContain(
      'Estimation moins précise dans ce quartier : l’Insee conseille de lire ces chiffres avec prudence.',
    );
  });

  it('says the census does not give the dwellings of the area it names', () => {
    render(
      <HousingProfile
        housing={{ status: 'missing' }}
        subject="neighbourhood"
      />,
    );
    expect(block().textContent).toContain(
      'Le recensement ne donne pas les logements de ce quartier.',
    );

    cleanup();
    render(
      <HousingProfile housing={{ status: 'missing' }} subject="commune" />,
    );
    expect(block('commune').textContent).toContain(
      'Le recensement ne donne pas les logements de cette commune.',
    );

    cleanup();
    render(
      <HousingProfile
        housing={{ status: 'missing' }}
        subject="commune-split"
      />,
    );
    expect(block('commune-split').textContent).toContain(
      'Le recensement ne donne pas les logements de tous les quartiers de cette commune.',
    );
  });

  it('names the area in its insufficient sentence, at every scale', () => {
    render(
      <HousingProfile
        housing={{ status: 'insufficient' }}
        subject="neighbourhood"
      />,
    );
    expect(block().textContent).toContain(
      'Données insuffisantes : moins de 30 résidences principales dans ce quartier.',
    );

    cleanup();
    render(
      <HousingProfile housing={{ status: 'insufficient' }} subject="commune" />,
    );
    expect(block('commune').textContent).toContain(
      'Données insuffisantes : moins de 30 résidences principales dans cette commune.',
    );
    expect(block('commune').textContent).toContain(
      'Source : Insee, recensement de la population 2023.',
    );

    cleanup();
    render(
      <HousingProfile
        housing={{ status: 'insufficient' }}
        subject="commune-split"
      />,
    );
    expect(block('commune-split').textContent).toContain(
      'Données insuffisantes : moins de 30 résidences principales dans cette commune.',
    );
  });
});
