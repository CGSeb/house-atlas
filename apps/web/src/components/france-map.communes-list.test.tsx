import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  balmaLabel,
  clickBalma,
  clickOn,
  communePanel,
  laPlaineZone,
  neighbourhoodPanel,
  pechbusqueLabel,
  stubMapApi,
  urlParam,
} from '../../test/commune-map';
import { emit, fake, resetFake } from '../../test/maplibre-fake';
import { FranceMap } from './france-map';

vi.mock('maplibre-gl', () => import('../../test/maplibre-fake'));

const communeList = (): HTMLElement | null =>
  screen.queryByRole('navigation', { name: 'Communes visibles' });

function showInView(...features: object[]): void {
  fake.features.length = 0;
  fake.features.push(...features);
  emit('idle');
}

const buttons = (): HTMLElement[] =>
  within(communeList() ?? document.body).getAllByRole('button');

describe('FranceMap visible communes', () => {
  beforeEach(() => {
    fake.zoom = 11;
  });

  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('lists the communes drawn on screen by name, in French order, above the neighbourhoods', () => {
    stubMapApi();
    render(<FranceMap />);
    emit('load');
    showInView(
      pechbusqueLabel,
      { properties: { code: '31555', name: 'Écully' } },
      balmaLabel,
      balmaLabel,
    );
    const list = communeList();
    expect(
      within(list ?? document.body).getByText(
        'Cliquez une commune sur la carte ou dans la liste.',
      ),
    ).toBeDefined();
    expect(buttons().map((button) => button.textContent)).toEqual([
      'Balma',
      'Écully',
      'Pechbusque',
    ]);
    const neighbourhoods = screen.getByRole('navigation', {
      name: 'Quartiers visibles',
    });
    expect(
      list?.compareDocumentPosition(neighbourhoods) ??
        Node.DOCUMENT_POSITION_PRECEDING,
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(
      within(neighbourhoods).getByText(
        'Zoomez pour voir les quartiers de ces communes.',
      ),
    ).toBeDefined();
  });

  it('shows no commune list and the usual message without a commune on screen', () => {
    stubMapApi();
    render(<FranceMap />);
    emit('load');
    showInView();
    expect(communeList()).toBeNull();
    expect(
      screen.getByText(
        'Aucun quartier à l’écran : zoomez sur le territoire pilote pour voir ses quartiers.',
      ),
    ).toBeDefined();
  });

  it('keeps the usual prompt of the neighbourhoods once they are drawn', () => {
    stubMapApi();
    render(<FranceMap />);
    emit('load');
    showInView(balmaLabel, laPlaineZone);
    expect(
      screen.queryByText('Zoomez pour voir les quartiers de ces communes.'),
    ).toBeNull();
    expect(
      screen.getByText(/^Cliquez un quartier sur la carte ou dans la liste/),
    ).toBeDefined();
  });

  it('walks the list with the arrows, Home and End, as a single tab stop', () => {
    stubMapApi();
    render(<FranceMap />);
    emit('load');
    showInView(balmaLabel, pechbusqueLabel);
    const [balma, pechbusque] = buttons();
    expect([balma?.tabIndex, pechbusque?.tabIndex]).toEqual([0, -1]);
    balma?.focus();
    fireEvent.keyDown(balma ?? document.body, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(pechbusque);
    fireEvent.keyDown(pechbusque ?? document.body, { key: 'Home' });
    expect(document.activeElement).toBe(balma);
    fireEvent.keyDown(balma ?? document.body, { key: 'End' });
    expect(document.activeElement).toBe(pechbusque);
    fireEvent.keyDown(pechbusque ?? document.body, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(balma);
  });

  it('selects the chosen commune, focuses its panel, marks it current and gives the focus back on close', async () => {
    stubMapApi();
    render(<FranceMap />);
    emit('load');
    showInView(balmaLabel, pechbusqueLabel);
    const choice = within(communeList() ?? document.body).getByRole('button', {
      name: 'Pechbusque',
    });
    choice.focus();
    fireEvent.click(choice);
    expect(
      await screen.findByRole('heading', { name: 'Pechbusque', level: 2 }),
    ).toBeDefined();
    expect(document.activeElement).toBe(communePanel());
    expect(choice.getAttribute('aria-current')).toBe('true');
    expect(urlParam('commune')).toBe('31411');
    fireEvent.click(
      within(communePanel() ?? document.body).getByRole('button', {
        name: 'Fermer',
      }),
    );
    expect(document.activeElement).toBe(choice);
  });

  it('closes the commune when a neighbourhood is chosen, and the other way round', async () => {
    stubMapApi();
    render(<FranceMap />);
    await clickBalma();
    clickOn(laPlaineZone);
    expect(
      await screen.findByRole('heading', { name: 'La Plaine' }),
    ).toBeDefined();
    expect(communePanel()).toBeNull();
    expect(urlParam('commune')).toBeNull();
    expect(urlParam('quartier')).toBe('310440102');
    clickOn(balmaLabel, laPlaineZone);
    expect(await screen.findByRole('heading', { name: 'Balma' })).toBeDefined();
    expect(neighbourhoodPanel()).toBeNull();
    expect(urlParam('quartier')).toBeNull();
    expect(urlParam('commune')).toBe('31044');
  });

  it('closes the commune when a neighbourhood is chosen in its list', async () => {
    stubMapApi();
    render(<FranceMap />);
    await clickBalma();
    showInView(balmaLabel, laPlaineZone);
    fireEvent.click(
      within(
        screen.getByRole('navigation', {
          name: 'Quartiers visibles',
          hidden: true,
        }),
      ).getByRole('button', { name: /^La Plaine/, hidden: true }),
    );
    expect(
      await screen.findByRole('heading', { name: 'La Plaine' }),
    ).toBeDefined();
    expect(communePanel()).toBeNull();
  });

  it('closes the commune when a building or an address is chosen', async () => {
    stubMapApi();
    render(<FranceMap />);
    await clickBalma();
    clickOn({ properties: { rnb_id: '1K3ZEF251TEQ', energy_label: 'D' } });
    expect(communePanel()).toBeNull();
    expect(urlParam('commune')).toBeNull();
    clickOn(balmaLabel);
    expect(await screen.findByRole('heading', { name: 'Balma' })).toBeDefined();
    expect(
      screen.queryByRole('region', { name: 'Bâtiment sélectionné' }),
    ).toBeNull();
    fireEvent.change(
      screen.getByRole('searchbox', { name: 'Rechercher une adresse' }),
      { target: { value: '12 rue' } },
    );
    fireEvent.click(await screen.findByRole('button', { name: /Rue Floréal/ }));
    expect(communePanel()).toBeNull();
    expect(urlParam('commune')).toBeNull();
  });
});
