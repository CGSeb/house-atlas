import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  activitiesSouth,
  laPlaine,
  pechbusque,
} from '../../test/neighbourhood-fixtures';
import { balma } from '../../test/commune-fixtures';
import { LivingStandard } from './living-standard';

const LEDE =
  'Le niveau de vie est le revenu d’un ménage après impôts et aides, ramené à une personne seule pour comparer des ménages de tailles différentes.';
const SOURCE =
  'Source : Insee, revenus des ménages 2021 (Filosofi). C’est la dernière année publiée par quartier.';
const MEDIAN_CONTEXT =
  'La moitié des habitants a plus, l’autre moitié a moins.';
const MIDDLE_CONTEXT = 'Un quart des habitants a moins, un quart a plus.';
const COMMUNE_CONTEXT = 'Médiane de la commune.';
const FRANCE_CONTEXT = 'Médiane nationale.';
const NOT_PUBLISHED_QUARTIER =
  'L’Insee ne publie pas le niveau de vie de ce quartier, par exemple parce que trop peu de ménages y vivent.';
const NOT_PUBLISHED_COMMUNE =
  'L’Insee ne publie pas le niveau de vie de cette commune, par exemple parce que trop peu de ménages y vivent.';

const block = (): HTMLElement =>
  screen.getByRole('region', { name: 'Niveau de vie' });

const paragraphs = (): string[] =>
  [...block().querySelectorAll('p')].map(
    ({ textContent }) => textContent?.replace(/\s+/g, ' ') ?? '',
  );

const figures = (
  livingStandard: Parameters<typeof LivingStandard>[0]['livingStandard'],
  commune?: Parameters<typeof LivingStandard>[0]['commune'],
): void => {
  render(<LivingStandard livingStandard={livingStandard} commune={commune} />);
};

describe('LivingStandard', () => {
  afterEach(cleanup);

  it('shows the median, the middle half, the commune and France, in that order, for a neighbourhood of a split commune', () => {
    figures(laPlaine.livingStandard, {
      communeName: 'Balma',
      communeCode: '31044',
    });

    expect(block().id).toBe('niveau-de-vie');
    expect(paragraphs()).toEqual([
      LEDE,
      'Niveau de vie médian',
      '25 980€ par an',
      MEDIAN_CONTEXT,
      'Moitié centrale des habitants',
      '19 500 à 33 070€ par an',
      MIDDLE_CONTEXT,
      'Balma',
      '28 580€ par an',
      COMMUNE_CONTEXT,
      'France métropolitaine',
      '23 080€ par an',
      FRANCE_CONTEXT,
      SOURCE,
    ]);
  });

  it('omits the middle half and the commune reference when they are not published, without saying anything', () => {
    figures(pechbusque.livingStandard);

    expect(paragraphs()).toEqual([
      LEDE,
      'Niveau de vie médian',
      '36 660€ par an',
      MEDIAN_CONTEXT,
      'France métropolitaine',
      '23 080€ par an',
      FRANCE_CONTEXT,
      SOURCE,
    ]);
  });

  it('replaces the two first figures by a sentence when nothing is published, and keeps the references below', () => {
    figures(activitiesSouth.livingStandard, {
      communeName: 'Balma',
      communeCode: '31044',
    });

    expect(paragraphs()).toEqual([
      LEDE,
      NOT_PUBLISHED_QUARTIER,
      'Balma',
      '28 580€ par an',
      COMMUNE_CONTEXT,
      'France métropolitaine',
      '23 080€ par an',
      FRANCE_CONTEXT,
      SOURCE,
    ]);
  });

  it('keeps only the France reference when nothing is published and no commune median exists', () => {
    figures({
      median: null,
      middleHalf: null,
      communeMedian: null,
      franceMedian: 23080,
    });

    expect(paragraphs()).toEqual([
      LEDE,
      NOT_PUBLISHED_COMMUNE,
      'France métropolitaine',
      '23 080€ par an',
      FRANCE_CONTEXT,
      SOURCE,
    ]);
  });

  it('speaks of the commune, not of the neighbourhood, when the block covers a whole commune', () => {
    figures({
      median: null,
      middleHalf: null,
      franceMedian: 23080,
    });

    expect(paragraphs()).toEqual([
      LEDE,
      NOT_PUBLISHED_COMMUNE,
      'France métropolitaine',
      '23 080€ par an',
      FRANCE_CONTEXT,
      SOURCE,
    ]);
  });

  it('shows three figures on a commune page, with no commune reference', () => {
    figures(balma.livingStandard);

    expect(paragraphs()).toEqual([
      LEDE,
      'Niveau de vie médian',
      '28 580€ par an',
      MEDIAN_CONTEXT,
      'Moitié centrale des habitants',
      '20 260 à 38 470€ par an',
      MIDDLE_CONTEXT,
      'France métropolitaine',
      '23 080€ par an',
      FRANCE_CONTEXT,
      SOURCE,
    ]);
  });

  it('labels the commune reference with the commune name, or with its code when the name is missing', () => {
    figures(laPlaine.livingStandard, {
      communeName: null,
      communeCode: '31044',
    });

    expect(paragraphs()).toContain('Commune 31044');

    cleanup();

    figures(laPlaine.livingStandard, {
      communeName: 'Balma',
      communeCode: '31044',
    });
    expect(paragraphs()).toContain('Balma');
  });

  it('gives no warning colour and no qualifying word to any figure', () => {
    figures(laPlaine.livingStandard, {
      communeName: 'Balma',
      communeCode: '31044',
    });

    expect(
      block().querySelector('[class*="danger"], [class*="warning"], svg'),
    ).toBeNull();
    expect(block().textContent).not.toMatch(
      /aisé|modeste|au-dessus|en dessous|↑|↓|↗|↘/,
    );
  });
});
