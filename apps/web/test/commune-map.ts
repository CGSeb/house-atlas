import { screen } from '@testing-library/react';
import {
  balma,
  balmaCommuneRents,
  balmaPrices,
  pechbusqueCommune,
  pechbusqueCommunePrices,
  pechbusqueCommuneRents,
} from './commune-fixtures';
import { emit, fake } from './maplibre-fake';
import {
  type Answer,
  balmaRents,
  laPlaine,
  laPlainePrices,
  stubApi,
} from './neighbourhood-fixtures';

export const balmaLabel = { properties: { code: '31044', name: 'Balma' } };

export const pechbusqueLabel = {
  properties: { code: '31411', name: 'Pechbusque' },
};

export const laPlaineZone = {
  properties: { code: '310440102', name: 'La Plaine', commune: 'Balma' },
};

const floreal = {
  id: '31044_0329_00012',
  label: '12 Rue Floréal, 31130 Balma',
  rnbId: null,
  longitude: 1.5,
  latitude: 43.6,
};

const COMMUNES: Record<string, [object, object, object]> = {
  '31044': [balma, balmaPrices, balmaCommuneRents],
  '31411': [pechbusqueCommune, pechbusqueCommunePrices, pechbusqueCommuneRents],
};

interface CommuneAnswers {
  figures?: Answer | undefined;
  rents?: Answer | undefined;
}

function communeAnswer(path: string, answers: CommuneAnswers): Answer {
  const [, , code = '', resource = ''] = path.split('/');
  const [commune, prices, rents] = COMMUNES[code] ?? [];
  const missing = new Response(null, { status: 404 });
  if (resource === 'prices') return prices ?? missing;
  if (resource === 'rents') return answers.rents ?? rents ?? missing;
  return answers.figures ?? commune ?? missing;
}

function neighbourhoodAnswer(path: string): Answer {
  if (path.endsWith('/prices')) return laPlainePrices;
  if (path.endsWith('/rents')) return balmaRents('310440102');
  return laPlaine;
}

export function stubMapApi(figures?: () => Answer, rents?: Answer) {
  return stubApi((path) => {
    if (path.startsWith('/communes/'))
      return communeAnswer(path, { figures: figures?.(), rents });
    if (path.startsWith('/neighbourhoods/')) return neighbourhoodAnswer(path);
    return { suggestions: [floreal] };
  });
}

export const communePanel = (): HTMLElement | null =>
  screen.queryByRole('region', { name: 'Commune sélectionnée' });

export const neighbourhoodPanel = (): HTMLElement | null =>
  screen.queryByRole('region', { name: 'Quartier sélectionné' });

export const urlParam = (name: string): string | null =>
  new URLSearchParams(window.location.search).get(name);

export function clickOn(...features: object[]): void {
  fake.features.length = 0;
  fake.features.push(...features);
  emit('click');
}

export async function clickBalma(): Promise<HTMLElement> {
  emit('load');
  clickOn(balmaLabel, laPlaineZone);
  return screen.findByRole('heading', { name: 'Balma' });
}
