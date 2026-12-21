import type {
  Commune,
  CommunePrices,
  CommuneRents,
  IrisKind,
} from '@house-atlas/shared';
import {
  type Answer,
  balmaRents,
  labels,
  pechbusqueRents,
  periods,
  stubApi,
  territory,
  years,
} from './neighbourhood-fixtures';

const zone = (code: string, name: string, kind: IrisKind = 'housing') => ({
  code,
  name,
  kind,
});

export const balma: Commune = {
  code: '31044',
  name: 'Balma',
  buildings: 6315,
  energyLabels: labels(120, 410, 1730, 640, 210, 70, 25),
  housing: { status: 'missing' },
  constructionPeriods: periods(60, 180, 1290, 420, 630),
  livingStandard: {
    median: 28580,
    middleHalf: { from: 20260, to: 38470 },
    franceMedian: 23080,
  },
  neighbourhoods: [
    zone('310440101', 'Centre'),
    zone('310440103', 'Centre Ancien'),
    zone('310440102', 'La Plaine'),
    zone('310440106', 'Lasbordes'),
    zone('310440104', 'Le Château'),
    zone('310440105', 'Saint-Clair-Coteaux'),
    zone('310440108', 'Zone d’Activités Nord', 'activity'),
    zone('310440107', 'Zone d’Activités Sud', 'activity'),
  ],
};

export const balmaPrices: CommunePrices = {
  code: '31044',
  period: { from: 2021, to: 2025 },
  propertyTypes: [
    {
      propertyType: 'house',
      price: { medianPricePerSqm: 3980, sales: 312 },
      years: years([3720, 70], [4310, 66], null, [3890, 58], [3850, 61]),
    },
    {
      propertyType: 'apartment',
      price: { medianPricePerSqm: 3450, sales: 1210 },
      years: years(
        [3380, 260],
        [3490, 251],
        [3520, 228],
        [3410, 214],
        [3460, 257],
      ),
    },
  ],
  neighbourhoods: [
    { code: '310440101', medianPricePerSqm: 3610 },
    { code: '310440103', medianPricePerSqm: 3720 },
    { code: '310440102', medianPricePerSqm: 3480 },
    { code: '310440106', medianPricePerSqm: 3290 },
    { code: '310440104', medianPricePerSqm: 3380 },
    { code: '310440105', medianPricePerSqm: 3550 },
    { code: '310440108', medianPricePerSqm: null },
    { code: '310440107', medianPricePerSqm: null },
  ],
};

export const balmaCommuneRents: CommuneRents = {
  code: '31044',
  propertyTypes: balmaRents('31044').propertyTypes,
  retrievedOn: '2026-11-20',
};

export const pechbusqueCommuneRents: CommuneRents = {
  code: '31411',
  propertyTypes: pechbusqueRents.propertyTypes,
  retrievedOn: pechbusqueRents.retrievedOn,
};

export const pechbusqueCommuneWithoutRents: CommuneRents = {
  ...pechbusqueCommuneRents,
  propertyTypes: pechbusqueCommuneRents.propertyTypes.map((type) => ({
    ...type,
    estimate: null,
  })),
};

export const pechbusqueCommune: Commune = {
  code: '31411',
  name: 'Pechbusque',
  buildings: 634,
  energyLabels: labels(11, 8, 18, 33, 10, 5, 1),
  housing: { status: 'missing' },
  constructionPeriods: periods(4, 11, 16, 7, 9),
  livingStandard: { median: 36660, middleHalf: null, franceMedian: 23080 },
  neighbourhoods: [zone('314110000', 'Pechbusque', 'wholeCommune')],
};

export const pechbusqueCommunePrices: CommunePrices = {
  code: '31411',
  period: { from: 2021, to: 2025 },
  propertyTypes: [
    {
      propertyType: 'house',
      price: { medianPricePerSqm: 3490, sales: 21 },
      years: years(null, [3410, 5], null, null, [4010, 6]),
    },
    { propertyType: 'apartment', price: null, years: [] },
  ],
  neighbourhoods: [{ code: '314110000', medianPricePerSqm: null }],
};

export interface CommuneAnswers {
  commune: Answer;
  prices?: Answer;
  rents?: Answer;
  territory?: Answer;
}

function pick(path: string, answers: CommuneAnswers): Answer {
  if (path === '/territory') return answers.territory ?? territory;
  if (path.endsWith('/prices')) return answers.prices ?? balmaPrices;
  if (path.endsWith('/rents')) return answers.rents ?? balmaCommuneRents;
  return answers.commune;
}

export function stubCommuneApi(answers: CommuneAnswers) {
  return stubApi((path) => pick(path, answers));
}
