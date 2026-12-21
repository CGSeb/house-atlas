import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AddressHeader, type SummaryPiece } from './address-header';

const ADDRESS = '18 Rue Floréal, 31130 Balma';
const POSITION = { latitude: 43.61436, longitude: 1.49562 };
const FULL_SUMMARY: SummaryPiece[] = [
  { text: 'Maison de 79 m²' },
  { text: 'construite en 2000' },
  { lead: 'quartier ', text: 'Le Château', href: '/quartiers/310440104' },
  { text: 'Balma', href: '/communes/31044' },
];

function renderHeader(summary: readonly SummaryPiece[] = FULL_SUMMARY) {
  return render(
    <AddressHeader
      address={ADDRESS}
      summary={summary}
      position={POSITION}
      onSelectAddress={() => undefined}
    />,
  );
}

function stubClipboard(writeText: () => Promise<void>): void {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  });
}

function field(): HTMLInputElement {
  return screen.getByRole<HTMLInputElement>('searchbox');
}

describe('AddressHeader', () => {
  afterEach(() => {
    cleanup();
  });

  it('titles the page with the address', () => {
    renderHeader();

    expect(
      screen.getByRole('heading', { level: 1, name: ADDRESS }),
    ).toBeDefined();
  });

  it('leads home from the brand, named for the arrow it becomes on a phone', () => {
    renderHeader();

    const home = screen.getByRole('link', { name: 'House Atlas, accueil' });
    expect(home.getAttribute('href')).toBe('/');
    expect(home.textContent).toBe('House Atlas');
    expect(within(home).getByAltText('').getAttribute('src')).toBe('/icon.svg');
  });

  it('leads to the map at the address from the primary button', () => {
    renderHeader();

    for (const map of screen.getAllByRole('link', {
      name: 'Voir sur la carte',
    })) {
      expect(map.getAttribute('href')).toBe('/carte#18/43.61436/1.49562/0/50');
      expect(map.className).toContain('bg-foreground');
    }
  });

  it('writes the whole summary, with the neighbourhood and the commune as links', () => {
    renderHeader();

    expect(screen.getByRole('paragraph').textContent).toBe(
      'Maison de 79 m², construite en 2000, quartier Le Château, Balma',
    );
    expect(
      screen.getByRole('link', { name: 'Le Château' }).getAttribute('href'),
    ).toBe('/quartiers/310440104');
    expect(
      screen.getByRole('link', { name: 'Balma' }).getAttribute('href'),
    ).toBe('/communes/31044');
  });

  it('writes a reduced summary with its only pieces', () => {
    renderHeader([{ text: 'Immeuble de 12 logements' }]);

    expect(screen.getByRole('paragraph').textContent).toBe(
      'Immeuble de 12 logements',
    );
    expect(
      within(screen.getByRole('paragraph')).queryAllByRole('link'),
    ).toHaveLength(0);
  });

  it('leaves the summary line out without any piece', () => {
    renderHeader([]);

    expect(screen.queryByRole('paragraph')).toBeNull();
  });

  it('cuts the address on one line on a phone while keeping its whole text', () => {
    renderHeader();

    const title = screen.getByRole('heading', { level: 1 });
    expect(title.textContent).toBe(ADDRESS);
    expect(title.className).toContain('truncate');
    expect(title.className).toContain('min-[960px]:whitespace-normal');
  });

  it('puts the map button before Copier le lien on a phone only, in the focus order too', () => {
    renderHeader();

    const [phoneMap, desktopMap] = screen.getAllByRole('link', {
      name: 'Voir sur la carte',
    });
    const copy = screen.getByRole('button', { name: /Copier le lien/ });
    expect(phoneMap?.className).toContain('min-[960px]:hidden');
    expect(desktopMap?.className).toContain('max-[959px]:hidden');
    const focusOrder = [...document.querySelectorAll<HTMLElement>('a, button')];
    expect(
      focusOrder.filter((element) =>
        [phoneMap, copy, desktopMap].includes(element),
      ),
    ).toEqual([phoneMap, copy, desktopMap]);
  });

  it('keeps the buttons right below the address line on a phone without summary', () => {
    renderHeader([]);

    const actions = screen.getByRole('button', { name: /Copier le lien/ })
      .parentElement?.parentElement;
    expect(actions?.className).not.toMatch(/row-start/);
  });

  it('keeps the closed field out of the keyboard path', () => {
    renderHeader();

    expect(field().closest('[inert]')).not.toBeNull();
  });

  it('keeps the copy of the link and its messages', async () => {
    stubClipboard(() => Promise.resolve());
    renderHeader();

    fireEvent.click(screen.getByRole('button', { name: 'Copier le lien' }));

    expect(await screen.findByText('Lien copié')).toBeDefined();
  });

  it('says when the browser refuses to copy the link', async () => {
    stubClipboard(() => Promise.reject(new Error('denied')));
    renderHeader();

    fireEvent.click(screen.getByRole('button', { name: 'Copier le lien' }));

    expect(
      await screen.findByText(
        'Copie impossible : copiez l’adresse de la page depuis le navigateur',
      ),
    ).toBeDefined();
  });
});
