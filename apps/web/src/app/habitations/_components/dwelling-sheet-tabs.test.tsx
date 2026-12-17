import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import {
  type MockInstance,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import {
  balmaRisks,
  florealDwelling,
  gerardPhilipe,
  stubSheetApi,
} from '../../../../test/dwelling-fixtures';
import { resetFake } from '../../../../test/maplibre-fake';
import { DwellingSheet } from './dwelling-sheet';

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

const SHEET = '/habitations/31044_0329_00018';

const tab = (name: string) => screen.getByRole('tab', { name });

const openTab = () =>
  screen
    .getAllByRole('tab')
    .filter((element) => element.getAttribute('aria-selected') === 'true')
    .map(({ textContent }) => textContent);

const openPanels = () =>
  screen
    .getAllByRole('tabpanel')
    .map((panel) => panel.querySelector('h2')?.textContent);

function openAt(hash: string, dwelling = florealDwelling): void {
  window.history.replaceState(null, '', `${SHEET}${hash}`);
  render(<DwellingSheet dwelling={dwelling} />);
}

function stubMatchMedia(desktop: boolean): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: desktop,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}

describe('DwellingSheet tabs', () => {
  let replaceState: MockInstance<History['replaceState']>;
  let pushState: MockInstance<History['pushState']>;
  let scrollTo: MockInstance<Window['scrollTo']>;
  let scrollBy: MockInstance<Window['scrollBy']>;
  let scrollIntoView: MockInstance<Element['scrollIntoView']>;

  beforeEach(() => {
    stubSheetApi();
    stubMatchMedia(true);
    replaceState = vi.spyOn(window.history, 'replaceState');
    pushState = vi.spyOn(window.history, 'pushState');
    scrollTo = vi.spyOn(window, 'scrollTo');
    scrollBy = vi.spyOn(window, 'scrollBy');
    scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView');
  });

  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
  });

  it('opens on Énergie, one block at a time, without rewriting the address', () => {
    openAt('');

    expect(
      screen.getByRole('tablist', { name: 'Rubriques de la fiche' }),
    ).toBeDefined();
    expect(openTab()).toEqual(['Énergie']);
    expect(openPanels()).toEqual(['Énergie']);
    expect(screen.getByRole('tabpanel', { name: 'Énergie' })).toBeDefined();
    expect(window.location.hash).toBe('');
    expect(replaceState).toHaveBeenCalledTimes(1);
  });

  it('opens on the tab its anchor names, at the top of the page', () => {
    openAt('#risques');

    expect(openTab()).toEqual(['Risques']);
    expect(openPanels()).toEqual(['Risques']);
    expect(scrollTo).not.toHaveBeenCalled();
    expect(scrollBy).not.toHaveBeenCalled();
    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(window.location.hash).toBe('#risques');
  });

  it('gives no element the id of a tab anchor, so the browser never jumps to a block', () => {
    openAt('#risques');

    const anchors = screen
      .getAllByRole('tab', { hidden: true })
      .map((element) => element.id.replace(/-tab$/, ''));

    expect(anchors).toEqual([
      'energie',
      'batiment',
      'renovation',
      'copropriete',
      'services',
      'risques',
      'quartier',
      'references',
    ]);
    for (const anchor of anchors) {
      expect(document.getElementById(anchor)).toBeNull();
    }
  });

  it.each([
    ['an unknown anchor', '#inconnue', florealDwelling],
    ['an empty anchor', '#', florealDwelling],
    ['a misspelt anchor', '#Risques', florealDwelling],
    [
      'the neighbourhood anchor without a neighbourhood',
      '#quartier',
      { ...florealDwelling, iris: null },
    ],
  ])('opens on Énergie with %s, leaving it as it is', (_, hash, dwelling) => {
    openAt(hash, dwelling);

    expect(openTab()).toEqual(['Énergie']);
    expect(window.location.href).toBe(`http://localhost:3000${SHEET}${hash}`);
  });

  it('puts Rénovation between Bâtiment and Copropriété and opens it from its anchor', () => {
    openAt('#renovation');

    expect(
      screen.getAllByRole('tab').map(({ textContent }) => textContent),
    ).toEqual([
      'Énergie',
      'Bâtiment',
      'Rénovation',
      'Copropriété',
      'Services',
      'Risques',
      'Quartier',
      'Références',
    ]);
    expect(openTab()).toEqual(['Rénovation']);
    expect(openPanels()).toEqual(['Rénovation']);
    expect(
      within(screen.getByRole('tabpanel')).getByText(
        'Aucune indication sur les énergies renouvelables pour ce bâtiment.',
      ),
    ).toBeDefined();
  });

  it('opens the neighbourhood tab its anchor names', () => {
    openAt('#quartier');

    expect(openPanels()).toEqual(['Quartier : Le Château']);
  });

  it('writes the anchor of a chosen tab without a new history entry', () => {
    openAt('');
    const entries = window.history.length;

    fireEvent.click(tab('Risques'));

    expect(openTab()).toEqual(['Risques']);
    expect(openPanels()).toEqual(['Risques']);
    expect(window.location.href).toBe(`http://localhost:3000${SHEET}#risques`);
    expect(window.history.length).toBe(entries);
    expect(pushState).not.toHaveBeenCalled();
  });

  it.each([
    ['ArrowRight', 'Énergie', 'Bâtiment'],
    ['ArrowLeft', 'Bâtiment', 'Énergie'],
    ['ArrowLeft', 'Énergie', 'Références'],
    ['ArrowRight', 'Références', 'Énergie'],
    ['ArrowDown', 'Énergie', 'Bâtiment'],
    ['ArrowUp', 'Énergie', 'Références'],
    ['End', 'Bâtiment', 'Références'],
    ['Home', 'Risques', 'Énergie'],
  ])('moves with %s from %s to %s on desktop', (key, from, to) => {
    openAt('');
    fireEvent.click(tab(from));

    fireEvent.keyDown(tab(from), { key });

    expect(openTab()).toEqual([to]);
    expect(document.activeElement).toBe(tab(to));
    expect(window.location.hash).toBe(`#${tab(to).id.replace(/-tab$/, '')}`);
  });

  it('leaves the up and down arrows to the page on a phone', () => {
    stubMatchMedia(false);
    openAt('');

    expect(screen.getByRole('tablist').getAttribute('aria-orientation')).toBe(
      'horizontal',
    );
    fireEvent.keyDown(tab('Énergie'), { key: 'ArrowDown' });
    fireEvent.keyDown(tab('Énergie'), { key: 'ArrowUp' });
    expect(openTab()).toEqual(['Énergie']);

    fireEvent.keyDown(tab('Énergie'), { key: 'ArrowRight' });
    expect(openTab()).toEqual(['Bâtiment']);
  });

  it('takes Tab from the open tab to its panel', () => {
    openAt('#services');

    expect(
      screen.getAllByRole('tab').map((element) => element.tabIndex),
    ).toEqual([-1, -1, -1, -1, 0, -1, -1, -1]);
    const panel = screen.getByRole('tabpanel');
    expect(panel.tabIndex).toBe(0);
    expect(tab('Services').getAttribute('aria-controls')).toBe(panel.id);
  });

  it('follows an anchor changed by hand', () => {
    openAt('');

    act(() => {
      window.history.replaceState(null, '', `${SHEET}#batiment`);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(openTab()).toEqual(['Bâtiment']);

    act(() => {
      window.history.replaceState(null, '', `${SHEET}#nulle-part`);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(openTab()).toEqual(['Énergie']);
    expect(window.location.hash).toBe('#nulle-part');
  });

  it('opens the tab of an alert link, brings the tabs on screen and focuses it', async () => {
    stubSheetApi({ risks: { ...balmaRisks, clayExposure: 'high' } });
    const scrollIntoView = vi
      .spyOn(Element.prototype, 'scrollIntoView')
      .mockImplementation(() => undefined);
    openAt('', gerardPhilipe);
    const alerts = await screen.findByRole('list', { name: 'Alertes' });

    fireEvent.click(
      within(alerts).getByRole('link', { name: 'Voir les risques' }),
    );

    expect(openTab()).toEqual(['Risques']);
    expect(document.activeElement).toBe(tab('Risques'));
    expect(window.location.hash).toBe('#risques');
    expect(pushState).not.toHaveBeenCalled();
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' });

    fireEvent.click(
      within(alerts).getByRole('link', { name: 'Voir l’énergie' }),
    );
    expect(openTab()).toEqual(['Énergie']);
    expect(document.activeElement).toBe(tab('Énergie'));
  });

  it('shows the risk alerts and the transport tile from the energy tab, loaded once', async () => {
    stubSheetApi({ risks: { ...balmaRisks, clayExposure: 'high' } });
    openAt('', gerardPhilipe);

    expect(openTab()).toEqual(['Énergie']);
    expect(await screen.findByRole('list', { name: 'Alertes' })).toBeDefined();
    const summary = screen.getByRole('region', { name: 'En bref' });
    await waitFor(() => {
      expect(
        within(summary).getByText('Transport le plus proche').parentElement
          ?.textContent,
      ).not.toContain('Chargement');
    });
    const calls = vi.mocked(fetch).mock.calls.length;

    fireEvent.click(tab('Risques'));
    fireEvent.click(tab('Quartier'));
    fireEvent.click(tab('Énergie'));

    expect(vi.mocked(fetch).mock.calls).toHaveLength(calls);
  });

  it('copies the link of the page with the anchor of the chosen tab', async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>(() =>
      Promise.resolve(),
    );
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    openAt('');

    fireEvent.click(screen.getByRole('button', { name: 'Copier le lien' }));
    await screen.findByText('Lien copié');
    expect(writeText).toHaveBeenLastCalledWith(`http://localhost:3000${SHEET}`);

    fireEvent.click(tab('Risques'));
    fireEvent.click(screen.getByRole('button', { name: 'Copier le lien' }));
    await waitFor(() => {
      expect(writeText).toHaveBeenLastCalledWith(
        `http://localhost:3000${SHEET}#risques`,
      );
    });
  });
});
