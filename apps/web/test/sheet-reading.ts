import { fireEvent, screen, within } from '@testing-library/react';

export const headLine = (): string | null | undefined =>
  screen.getByRole('heading', { level: 1 }).parentElement?.nextElementSibling
    ?.textContent;

export function firstPanel(): HTMLElement {
  const panel = document.getElementById('maison-panel');
  if (panel === null) throw new Error('the first tab panel is missing');
  return panel;
}

export const firstPanelText = (): string => firstPanel().textContent ?? '';

export async function alertTexts(): Promise<(string | null)[]> {
  await within(
    screen.getByRole('region', { name: 'Risques', hidden: true }),
  ).findByText(/ne remplacent pas/);
  const [list] = within(firstPanel()).queryAllByRole('list', {
    hidden: true,
  });
  if (list === undefined) return [];
  return within(list)
    .getAllByRole('listitem', { hidden: true })
    .map(({ textContent }) => textContent);
}

export function energyBlock() {
  const tab = screen.queryByRole('tab', { name: 'Énergie' });
  if (tab && tab.getAttribute('aria-selected') !== 'true') fireEvent.click(tab);
  return screen.getByRole('region', { name: 'Énergie' });
}

export const energyCards = (): (string | null)[] =>
  within(energyBlock())
    .queryAllByRole('listitem')
    .map(({ textContent }) => textContent);

export const energyGroups = (): (string | null)[] =>
  within(energyBlock())
    .queryAllByRole('heading', { level: 3 })
    .map(({ textContent }) => textContent);

export function energyGroup(title: string): HTMLElement {
  const heading = within(energyBlock()).getByRole('heading', {
    level: 3,
    name: title,
  });
  const element = heading.parentElement;
  if (element === null) throw new Error(`no group ${title}`);
  return element;
}

export const energyRows = (title: string): (string | null)[] =>
  [...energyGroup(title).querySelectorAll('dl > div')].map(
    ({ textContent }) => textContent,
  );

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

export const ELECTRICITY_GROUP = 'Électricité réellement consommée';

export const CLOSING_GROUPS = [ELECTRICITY_GROUP] as const;

export function energyLegends() {
  return within(energyBlock())
    .getAllByRole('button')
    .filter((button) => button.hasAttribute('aria-pressed'))
    .map((button) => button.textContent?.replace(/^\d+ /, ''));
}
