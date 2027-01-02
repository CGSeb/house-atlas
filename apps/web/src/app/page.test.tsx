import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Home from './page';

const push = vi.hoisted(() => vi.fn<(href: string) => void>());
const prefetchMap = vi.hoisted(() => vi.fn<(href: string) => void>());

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, prefetch: prefetchMap }),
}));

const SUGGESTION = {
  id: '31044_1490_00014',
  label: '14 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.495622,
  latitude: 43.614343,
};

const TITLE = "Regardez dans la maison avant d'y entrer";

const scene = () => screen.getByRole('region', { name: TITLE });

const searchbox = () =>
  screen.getByRole('searchbox', { name: 'Rechercher une adresse' });

function documentOrder(elements: Element[]): number[] {
  const all = [...document.querySelectorAll('*')];
  return elements.map((element) => all.indexOf(element));
}

describe('the home page', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>(() =>
        Promise.resolve(Response.json({ suggestions: [SUGGESTION] })),
      ),
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    push.mockClear();
    prefetchMap.mockClear();
  });

  it('shows on the sky the title, the labelled field, the open button and the covered communes, above the street', () => {
    render(<Home />);

    expect(scene().className).toContain('bg-sky');
    expect(scene().className).toContain('min-h-[calc(100dvh-3.75rem)]');
    expect(scene().className).toContain('text-foreground');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(TITLE);
    const inScene = within(scene());
    const parts = [
      inScene.getByRole('heading', { level: 1 }),
      inScene.getByText('Rechercher une adresse', { selector: 'label' }),
      inScene.getByRole('searchbox', { name: 'Rechercher une adresse' }),
      inScene.getByRole('button', { name: 'Ouvrir la maison' }),
      inScene.getByText("Pour l'instant à Balma et Pechbusque."),
      scene().querySelector('[data-drawing=scenery]'),
    ].filter((part) => part !== null);
    expect(parts).toHaveLength(6);
    const order = documentOrder(parts);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it('fills only the open button', () => {
    render(<Home />);

    const filled = [...document.querySelectorAll('button, a')].filter(
      (element) => element.className.includes('bg-foreground'),
    );
    expect(filled.map(({ textContent }) => textContent)).toEqual([
      'Ouvrir la maison',
    ]);
  });

  it('keeps the common header without a search', () => {
    render(<Home />);

    const header = screen.getByRole('banner');
    expect(within(header).queryByRole('searchbox')).toBeNull();
    expect(screen.getAllByRole('searchbox')).toHaveLength(1);
    expect(
      within(header).getByRole('link', { name: 'Carte' }).getAttribute('href'),
    ).toBe('/carte');
  });

  it('prepares the map when a map link is hovered, focused or touched, and not before', () => {
    render(<Home />);
    expect(prefetchMap).not.toHaveBeenCalled();

    const headerLink = within(screen.getByRole('banner')).getByRole('link', {
      name: 'Carte',
    });
    fireEvent.mouseEnter(headerLink);
    expect(prefetchMap).toHaveBeenCalledTimes(1);

    const bandLink = screen.getByRole('link', { name: 'Ouvrir la carte' });
    fireEvent.focus(bandLink);
    expect(prefetchMap).toHaveBeenCalledTimes(2);

    fireEvent.mouseEnter(bandLink);
    fireEvent.touchStart(bandLink);
    expect(prefetchMap).toHaveBeenCalledTimes(2);
    expect(prefetchMap).toHaveBeenCalledWith('/carte');
  });

  it('opens the sheet of the address chosen in the search', async () => {
    render(<Home />);

    fireEvent.change(searchbox(), { target: { value: '14 rue floréal' } });
    fireEvent.click(
      await screen.findByRole('button', { name: SUGGESTION.label }),
    );

    expect(push).toHaveBeenCalledWith('/habitations/31044_1490_00014');
  });

  it('opens the sheet of the first suggestion with the open button', async () => {
    render(<Home />);

    fireEvent.change(searchbox(), { target: { value: '14 rue floréal' } });
    await screen.findByRole('button', { name: SUGGESTION.label });
    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir la maison' }));

    expect(push).toHaveBeenCalledExactlyOnceWith(
      '/habitations/31044_1490_00014',
    );
  });

  it('shows the white band under the scene while the territory figures load', () => {
    render(<Home />);

    const loading = screen.getByText('Chargement des chiffres du territoire…');
    const band = screen.getByText(
      'Énergie, bâtiment, risques, services et prix du quartier, avec la source de chaque information.',
    );
    const mapLink = screen.getByRole('link', { name: 'Ouvrir la carte' });
    const order = documentOrder([scene(), band, loading, mapLink]);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(scene().contains(band)).toBe(false);
  });

  it('no longer presents the sheet cards, the small map or the pilot pill', () => {
    render(<Home />);

    for (const gone of [
      'Ce que contient une fiche',
      'Explorer le territoire pilote',
      'Plan du territoire pilote',
    ]) {
      expect(screen.queryByRole('region', { name: gone })).toBeNull();
      expect(screen.queryByRole('img', { name: gone })).toBeNull();
    }
    expect(screen.queryByText(/^Pilote :/)).toBeNull();
    expect(screen.queryByText(/étiquette énergie/)).toBeNull();
  });

  it('ends with the site footer, which leads to the sources', () => {
    render(<Home />);

    const footer = screen.getByRole('contentinfo');
    expect(
      screen.getByRole('main').compareDocumentPosition(footer) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(footer.textContent).toBe(
      'House Atlas · Sources des données · Le site ne montre aucune vente individuelle.',
    );
    expect(
      within(footer)
        .getByRole('link', { name: 'Sources des données' })
        .getAttribute('href'),
    ).toBe('/sources');
  });
});
