import type { AddressSuggestion } from '@house-atlas/shared';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SiteHeader } from './site-header';

const SUGGESTION: AddressSuggestion = {
  id: '31044_1490_00014',
  label: '14 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.495622,
  latitude: 43.614343,
};

function answerSuggestions(): void {
  vi.stubGlobal(
    'fetch',
    vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json({ suggestions: [SUGGESTION] })),
  );
}

const selectSpy = () => vi.fn<(suggestion: AddressSuggestion) => void>();

const prefetchMap = vi.hoisted(() => vi.fn<(href: string) => void>());

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: prefetchMap }),
}));

function openSearch(): HTMLElement {
  const opener = screen.getByRole('button', {
    name: 'Rechercher une adresse',
  });
  fireEvent.click(opener);
  return opener;
}

describe('SiteHeader', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    prefetchMap.mockClear();
  });

  it('links the brand to the home page and Carte to the map page', () => {
    render(<SiteHeader onSelectAddress={selectSpy()} />);

    const home = screen.getByRole('link', { name: 'House Atlas' });
    expect(home.getAttribute('href')).toBe('/');
    expect(within(home).getByAltText('').getAttribute('src')).toBe('/icon.svg');
    expect(
      screen.getByRole('link', { name: 'Carte' }).getAttribute('href'),
    ).toBe('/carte');
    expect(screen.queryByRole('heading')).toBeNull();
  });

  it('marks Carte as the current page on the map', () => {
    render(<SiteHeader onMap onSelectAddress={selectSpy()} />);

    expect(
      screen.getByRole('link', { name: 'Carte' }).getAttribute('aria-current'),
    ).toBe('page');
  });

  it.each([
    ['hovers the link', (link: HTMLElement) => fireEvent.mouseEnter(link)],
    ['takes the focus', (link: HTMLElement) => fireEvent.focus(link)],
  ])(
    'prepares the map once when the home page asks it, %s',
    async (_, prepare) => {
      render(<SiteHeader deferMapPrefetch />);

      prepare(screen.getByRole('link', { name: 'Carte' }));
      expect(prefetchMap).toHaveBeenCalledExactlyOnceWith('/carte');

      fireEvent.mouseEnter(screen.getByRole('link', { name: 'Carte' }));
      expect(prefetchMap).toHaveBeenCalledTimes(1);
    },
  );

  it('prepares no map on another page', () => {
    render(<SiteHeader />);

    fireEvent.mouseEnter(screen.getByRole('link', { name: 'Carte' }));
    fireEvent.focus(screen.getByRole('link', { name: 'Carte' }));

    expect(prefetchMap).not.toHaveBeenCalled();
  });

  it('lays the header on the sky, with the current page and the hover of Carte on white', () => {
    render(<SiteHeader onMap onSelectAddress={selectSpy()} />);

    expect(screen.getByRole('banner').className).toContain('bg-sky');
    expect(screen.getByRole('banner').className).not.toContain('text-muted');
    expect(screen.getByRole('link', { name: 'Carte' }).className).toContain(
      'hover:bg-surface-raised aria-[current=page]:bg-surface-raised',
    );
    expect(
      screen.getByRole('button', { name: 'Rechercher une adresse' }).className,
    ).not.toMatch(/hover:bg-/);
  });

  it.each([
    ['with the search', selectSpy()],
    ['without the search', undefined],
  ])('does not mark Carte as the current page elsewhere, %s', (_, onSelect) => {
    render(<SiteHeader onSelectAddress={onSelect} />);

    expect(
      screen.getByRole('link', { name: 'Carte' }).hasAttribute('aria-current'),
    ).toBe(false);
  });

  it('leaves the search out when no address can be chosen', () => {
    render(<SiteHeader />);

    expect(screen.queryByRole('searchbox')).toBeNull();
    expect(
      screen.queryByRole('button', { name: 'Rechercher une adresse' }),
    ).toBeNull();
    expect(screen.getByRole('link', { name: 'Carte' })).toBeDefined();
  });

  it('makes the brand the page heading when asked', () => {
    render(<SiteHeader brandAsHeading onSelectAddress={selectSpy()} />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'House Atlas' }),
    ).toBeDefined();
  });

  it('opens the search full screen from the magnifier and focuses its field', () => {
    render(<SiteHeader onSelectAddress={selectSpy()} />);

    const opener = openSearch();

    const dialog = screen.getByRole('dialog', {
      name: 'Rechercher une adresse',
    });
    expect(opener.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(within(dialog).getByRole('searchbox'));
  });

  it('closes the search with Fermer and gives the focus back to the magnifier', () => {
    render(<SiteHeader onSelectAddress={selectSpy()} />);
    const opener = openSearch();

    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('closes the search with Escape and gives the focus back to the magnifier', () => {
    render(<SiteHeader onSelectAddress={selectSpy()} />);
    const opener = openSearch();

    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Escape' });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('closes the search with Escape while suggestions are listed', async () => {
    answerSuggestions();
    render(<SiteHeader onSelectAddress={selectSpy()} />);
    const opener = openSearch();
    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: '14 rue floréal' },
    });
    await screen.findByRole('button', { name: SUGGESTION.label });

    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Escape' });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('closes the search and hands the chosen address over', async () => {
    answerSuggestions();
    const onSelectAddress = selectSpy();
    render(<SiteHeader onSelectAddress={onSelectAddress} />);
    openSearch();

    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: '14 rue floréal' },
    });
    fireEvent.click(
      await screen.findByRole('button', { name: SUGGESTION.label }),
    );

    expect(onSelectAddress).toHaveBeenCalledWith(SUGGESTION);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('gives the focus back to the magnifier before handing the chosen address over', async () => {
    answerSuggestions();
    const focusedOnSelect: (Element | null)[] = [];
    render(
      <SiteHeader
        onSelectAddress={() => focusedOnSelect.push(document.activeElement)}
      />,
    );
    const opener = openSearch();

    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: '14 rue floréal' },
    });
    fireEvent.click(
      await screen.findByRole('button', { name: SUGGESTION.label }),
    );

    expect(focusedOnSelect).toEqual([opener]);
    expect(document.activeElement).toBe(opener);
  });

  it('makes the rest of the page inert while the search is full screen', () => {
    render(
      <>
        <SiteHeader onSelectAddress={selectSpy()} />
        <main>
          <button type="button">Zoom in</button>
        </main>
      </>,
    );
    const carte = screen.getByRole('link', { name: 'Carte' });
    const zoom = screen.getByRole('button', { name: 'Zoom in' });

    openSearch();

    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.closest('[inert]')).toBeNull();
    expect(carte.closest('[inert]')).not.toBeNull();
    expect(zoom.closest('[inert]')).not.toBeNull();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Fermer' }));

    expect(document.querySelector('[inert]')).toBeNull();
  });
});
