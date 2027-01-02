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
vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: vi.fn<(href: string) => void>() }),
}));

vi.mock('maplibre-gl', () => import('../../test/maplibre-fake'));

const panel = (): HTMLElement =>
  screen.getByRole('complementary', { name: 'Panneau de la carte' });

const prompt = (): HTMLElement =>
  within(panel()).getByRole('heading', { level: 2 });

function showInView(...features: object[]): void {
  fake.features.length = 0;
  fake.features.push(...features);
  emit('idle');
}

describe('FranceMap panel prompt below the zoom 14', () => {
  beforeEach(() => {
    fake.zoom = 12;
  });

  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('says the map is loading until its first drawing', () => {
    stubMapApi();
    render(<FranceMap />);
    emit('load');
    expect(prompt().textContent).toBe('Chargement de la carte…');
    showInView(balmaLabel, laPlaineZone);
    expect(prompt().textContent).toBe(
      'Choisissez un quartier ou une commune sur la carte.',
    );
  });

  it('invites to zoom when nothing is selectable on screen', () => {
    stubMapApi();
    render(<FranceMap />);
    emit('load');
    showInView();
    expect(prompt().textContent).toBe(
      'Zoomez sur le territoire couvert pour voir les quartiers et les communes.',
    );
  });

  it('invites to choose a commune when only its pills are selectable', () => {
    stubMapApi();
    render(<FranceMap />);
    emit('load');
    showInView(balmaLabel, pechbusqueLabel);
    expect(prompt().textContent).toBe('Choisissez une commune sur la carte.');
  });

  it('invites to choose a neighbourhood when only its areas are selectable', () => {
    stubMapApi();
    render(<FranceMap />);
    emit('load');
    showInView(laPlaineZone, laPlaineZone);
    expect(prompt().textContent).toBe('Choisissez un quartier sur la carte.');
  });

  it('invites to choose a neighbourhood or a commune when both are selectable', () => {
    stubMapApi();
    render(<FranceMap />);
    emit('load');
    showInView(balmaLabel, laPlaineZone);
    expect(prompt().textContent).toBe(
      'Choisissez un quartier ou une commune sur la carte.',
    );
  });

  it.each([
    ['below the zoom 10', 9],
    ['from the zoom 10 to the zoom 14 excluded', 12],
    ['just below the zoom 14', 13.9],
  ])('shows no list on the range %s', (_name, zoom) => {
    stubMapApi();
    fake.zoom = zoom;
    render(<FranceMap />);
    emit('load');
    showInView(balmaLabel, pechbusqueLabel, laPlaineZone);
    expect(
      within(panel()).queryByRole('navigation', { name: 'Communes visibles' }),
    ).toBeNull();
    expect(
      within(panel()).queryByRole('navigation', {
        name: 'Quartiers visibles',
      }),
    ).toBeNull();
    expect(
      within(panel()).queryAllByRole('button', { hidden: true }),
    ).toHaveLength(1);
  });

  it('gives the panel back to the buildings view from the zoom 14', () => {
    stubMapApi();
    render(<FranceMap />);
    emit('load');
    showInView(balmaLabel, laPlaineZone);
    expect(
      within(panel()).queryByRole('navigation', {
        name: 'Quartiers visibles',
      }),
    ).toBeNull();
    fake.zoom = 14;
    emit('zoom');
    expect(within(panel()).getByText('Vous regardez')).toBeDefined();
    expect(
      within(panel()).queryByRole('navigation', {
        name: 'Quartiers visibles',
      }),
    ).toBeNull();
  });

  it('opens the commune of a clicked pill and gives the focus back on close', async () => {
    stubMapApi();
    render(<FranceMap />);
    emit('load');
    showInView(balmaLabel);
    const origin = screen.getByRole('button', { name: 'Les quartiers' });
    origin.focus();
    emit('click');
    expect(
      await screen.findByRole('heading', { name: 'Balma', level: 2 }),
    ).toBeDefined();
    expect(urlParam('commune')).toBe('31044');
    fireEvent.click(
      within(communePanel() ?? document.body).getByRole('button', {
        name: 'Fermer',
      }),
    );
    expect(document.activeElement).toBe(origin);
    expect(prompt().textContent).toBe('Choisissez une commune sur la carte.');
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
