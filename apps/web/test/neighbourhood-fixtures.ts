import {
  CONSTRUCTION_PERIODS,
  ENERGY_LABELS,
  type Neighbourhood,
  type NeighbourhoodPrices,
  type NeighbourhoodRents,
  type Territory,
} from '@house-atlas/shared';
import { vi } from 'vitest';

export const leChateauOutline =
  'M 167435 -5405490 L 167088 -5405611 166681 -5405810 166588 -5405830 166328 -5405813 166261 -5405983 166261 -5406126 166163 -5406496 166195 -5406523 166375 -5407128 166106 -5407121 165890 -5407283 166228 -5407414 166445 -5407561 166589 -5407580 166775 -5407424 167039 -5407066 167459 -5406735 167592 -5406948 167664 -5406995 168336 -5406990 168194 -5406753 168064 -5406474 168059 -5406418 168117 -5406370 167976 -5406165 167908 -5405908 167758 -5405752 167506 -5405569 Z';

const total = (counts: number[]): number =>
  counts.reduce((sum, count) => sum + count, 0);

export const labels = (...counts: number[]): Neighbourhood['energyLabels'] => ({
  diagnoses: total(counts),
  counts: ENERGY_LABELS.map((label, index) => ({
    label,
    count: counts[index] ?? 0,
  })),
});

export const periods = (
  ...counts: number[]
): Neighbourhood['constructionPeriods'] => ({
  diagnoses: total(counts),
  counts: CONSTRUCTION_PERIODS.map((period, index) => ({
    ...period,
    count: counts[index] ?? 0,
  })),
});

type Years = NeighbourhoodPrices['propertyTypes'][number]['years'];

export const years = (...prices: ([number, number] | null)[]): Years =>
  prices.map((price, index) => ({
    year: 2021 + index,
    price:
      price === null ? null : { medianPricePerSqm: price[0], sales: price[1] },
  }));

const PERIOD = { from: 2021, to: 2025 };

export const laPlaine: Neighbourhood = {
  code: '310440102',
  name: 'La Plaine',
  kind: 'housing',
  communeCode: '31044',
  communeName: 'Balma',
  buildings: 481,
  energyLabels: labels(14, 57, 458, 192, 27, 8, 0),
  housing: { status: 'missing' },
  constructionPeriods: periods(5, 26, 330, 38, 82),
  heatIsland: null,
  livingStandard: {
    median: 25980,
    middleHalf: { from: 19500, to: 33070 },
    communeMedian: 28580,
    franceMedian: 23080,
  },
};

export const laPlainePrices: NeighbourhoodPrices = {
  code: '310440102',
  period: PERIOD,
  propertyTypes: [
    {
      propertyType: 'house',
      price: { medianPricePerSqm: 4070, sales: 41 },
      years: years([3750, 10], [4520, 9], null, null, [3930, 10]),
    },
    {
      propertyType: 'apartment',
      price: { medianPricePerSqm: 3480, sales: 228 },
      years: years([3410, 55], [3500, 52], [3620, 44], [3470, 33], [3360, 44]),
    },
  ],
};

const balmaEstimate = (rentPerSqm: number, lower: number, upper: number) => ({
  rentPerSqm,
  lowerPerSqm: lower,
  upperPerSqm: upper,
  scale: 'commune' as const,
  reliability: 'reliable' as const,
});

export const balmaRents = (code: string): NeighbourhoodRents => ({
  code,
  communeCode: '31044',
  propertyTypes: [
    {
      propertyType: 'apartment',
      estimate: balmaEstimate(
        13.5358505647307,
        11.7483799475194,
        15.5952779301632,
      ),
    },
    {
      propertyType: 'house',
      estimate: balmaEstimate(
        14.9234547195791,
        11.4391283542438,
        19.4690971086711,
      ),
    },
  ],
  retrievedOn: '2026-11-20',
});

export const pechbusque: Neighbourhood = {
  code: '314110000',
  name: 'Pechbusque',
  kind: 'wholeCommune',
  communeCode: '31411',
  communeName: 'Pechbusque',
  buildings: 634,
  energyLabels: labels(11, 8, 18, 33, 10, 5, 1),
  housing: { status: 'missing' },
  constructionPeriods: periods(4, 11, 16, 7, 9),
  heatIsland: null,
  livingStandard: {
    median: 36660,
    middleHalf: null,
    communeMedian: null,
    franceMedian: 23080,
  },
};

export const pechbusquePrices: NeighbourhoodPrices = {
  code: '314110000',
  period: PERIOD,
  propertyTypes: [
    {
      propertyType: 'house',
      price: { medianPricePerSqm: 3490, sales: 21 },
      years: years(null, [3410, 5], null, null, [4010, 6]),
    },
    { propertyType: 'apartment', price: null, years: [] },
  ],
};

const nearbyEstimate = (rentPerSqm: number, lower: number, upper: number) => ({
  rentPerSqm,
  lowerPerSqm: lower,
  upperPerSqm: upper,
  scale: 'nearbyCommunes' as const,
  reliability: 'fewListings' as const,
});

export const pechbusqueRents: NeighbourhoodRents = {
  code: '314110000',
  communeCode: '31411',
  propertyTypes: [
    {
      propertyType: 'apartment',
      estimate: nearbyEstimate(
        12.6033886334774,
        10.7798480843598,
        14.7354029299293,
      ),
    },
    {
      propertyType: 'house',
      estimate: nearbyEstimate(
        12.3749585955724,
        9.12635612796641,
        16.7799281657284,
      ),
    },
  ],
  retrievedOn: '2026-11-20',
};

export const withoutEstimate = (
  rents: NeighbourhoodRents,
): NeighbourhoodRents => ({
  ...rents,
  propertyTypes: rents.propertyTypes.map((type) => ({
    ...type,
    estimate: null,
  })),
});

export const activitiesSouth: Neighbourhood = {
  code: '310440107',
  name: 'Zone d’Activités Sud',
  kind: 'activity',
  communeCode: '31044',
  communeName: 'Balma',
  buildings: 395,
  energyLabels: labels(8, 4, 66, 10, 7, 2, 1),
  housing: { status: 'missing' },
  constructionPeriods: periods(1, 2, 3, 3, 41),
  heatIsland: null,
  livingStandard: {
    median: null,
    middleHalf: null,
    communeMedian: 28580,
    franceMedian: 23080,
  },
};

export const leChateau: Neighbourhood = {
  code: '310440104',
  name: 'Le Château',
  kind: 'housing',
  communeCode: '31044',
  communeName: 'Balma',
  buildings: 1123,
  energyLabels: labels(31, 160, 282, 75, 27, 3, 3),
  housing: { status: 'missing' },
  constructionPeriods: periods(13, 13, 91, 78, 191),
  heatIsland: null,
  livingStandard: {
    median: 30550,
    middleHalf: { from: 21710, to: 40530 },
    communeMedian: 28580,
    franceMedian: 23080,
  },
};

export const leChateauPrices: NeighbourhoodPrices = {
  code: '310440104',
  period: PERIOD,
  propertyTypes: [
    {
      propertyType: 'house',
      price: { medianPricePerSqm: 3960, sales: 65 },
      years: years([3530, 12], [4610, 16], [4150, 10], [4220, 11], [3200, 16]),
    },
    {
      propertyType: 'apartment',
      price: { medianPricePerSqm: 3380, sales: 145 },
      years: years([3290, 27], [3470, 39], [3520, 18], [3160, 23], [3340, 38]),
    },
  ],
};

const square = (column: number, row: number): string => {
  const [x, y] = [column * 1000, row * 1000];
  return `M ${x} ${y} L ${x + 1000} ${y} ${x + 1000} ${y + 1000} ${x} ${y + 1000} Z`;
};

const ZONES = [
  ['310440101', 'Centre'],
  ['310440102', 'La Plaine'],
  ['310440103', 'Centre Ancien'],
  ['310440104', 'Le Château'],
  ['310440105', 'Saint-Clair-Coteaux'],
  ['310440106', 'Lasbordes'],
  ['310440107', 'Zone d’Activités Sud'],
  ['310440108', 'Zone d’Activités Nord'],
  ['314110000', 'Pechbusque'],
] as const;

export const territory: Territory = {
  neighbourhoods: ZONES.length,
  buildings: 8186,
  diagnoses: 3700,
  outline: {
    viewBox: '0 -3000 3000 3000',
    zones: ZONES.map(([code, name], index) => ({
      code,
      name,
      path: square(index % 3, -1 - Math.floor(index / 3)),
    })),
  },
};

export type Answer = object | Response | Error;

export interface Answers {
  neighbourhood: Answer;
  prices?: Answer;
  rents?: Answer;
  territory?: Answer;
}

export const pageProps = (code: string) => ({
  params: Promise.resolve({ code }),
  searchParams: Promise.resolve({}),
});

export function pathOf(input: Parameters<typeof fetch>[0]): string {
  if (input instanceof URL) return input.pathname;
  return typeof input === 'string' ? input : input.url;
}

function pick(path: string, answers: Answers): Answer {
  if (path === '/territory') return answers.territory ?? territory;
  if (path.endsWith('/prices')) return answers.prices ?? laPlainePrices;
  if (path.endsWith('/rents')) return answers.rents ?? balmaRents('310440102');
  return answers.neighbourhood;
}

export function stubApi(pickAnswer: (path: string) => Answer) {
  const fetchMock = vi.fn<typeof fetch>().mockImplementation((input) => {
    const answer = pickAnswer(pathOf(input));
    if (answer instanceof Error) return Promise.reject(answer);
    return Promise.resolve(
      answer instanceof Response ? answer : Response.json(answer),
    );
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

export function stubNeighbourhoodApi(answers: Answers) {
  return stubApi((path) => pick(path, answers));
}
