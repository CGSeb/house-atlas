import { screen, within } from '@testing-library/react';

export const headLine = (): string | null | undefined =>
  screen.getByRole('heading', { level: 1 }).nextElementSibling?.textContent;

export function tile(title: string): HTMLElement {
  const summary = screen.getByRole('region', { name: 'En bref' });
  const element = within(summary).getByText(title).parentElement;
  if (element === null) throw new Error(`no tile ${title}`);
  return element;
}

export const tileText = (title: string): string | null =>
  tile(title).textContent;

export async function alertTexts(): Promise<(string | null)[]> {
  await within(
    screen.getByRole('region', { name: 'Risques', hidden: true }),
  ).findByText(/ne remplacent pas/);
  const list = screen.queryByRole('list', { name: 'Alertes' });
  if (list === null) return [];
  return within(list)
    .getAllByRole('listitem')
    .map(({ textContent }) => textContent);
}

export const energyBlock = (): HTMLElement =>
  screen.getByRole('region', { name: 'Énergie' });

export const energyCards = (): (string | null)[] =>
  within(energyBlock())
    .queryAllByRole('listitem')
    .map(({ textContent }) => textContent);

export const energyGroups = (): (string | null)[] =>
  within(energyBlock())
    .queryAllByRole('heading', { level: 3 })
    .map(({ textContent }) => textContent);

function scaleRows(name: string): HTMLElement[] {
  const figure = within(energyBlock()).getByRole('figure', { name });
  const bars = figure.querySelector('[aria-hidden="true"]');
  if (bars === null) throw new Error(`no bars in ${name}`);
  return [...bars.children].filter(
    (row): row is HTMLElement => row instanceof HTMLElement,
  );
}

export const rowTexts = (name: string): (string | null)[] =>
  scaleRows(name).map(({ textContent }) => textContent);

export const dimmedLetters = (name: string): (string | null)[] =>
  scaleRows(name)
    .map((row) => row.firstElementChild)
    .filter((bar) => bar?.classList.contains('opacity-35') === true)
    .map((bar) => bar?.textContent ?? null);

const DETAIL_GROUPS = [
  'Isolation',
  'Chauffage et ventilation',
  'Consommation estimée',
] as const;

export const ELECTRICITY_GROUP = 'Électricité réellement consommée';

export const CLOSING_GROUPS = [...DETAIL_GROUPS, ELECTRICITY_GROUP] as const;
