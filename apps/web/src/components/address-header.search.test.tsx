import type { AddressSuggestion } from '@house-atlas/shared';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
const push = vi.hoisted(() => vi.fn<(href: string) => void>());

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

import { AddressHeader, type SummaryPiece } from './address-header';

const ADDRESS = '18 Rue Floréal, 31130 Balma';
const POSITION = { latitude: 43.61436, longitude: 1.49562 };
const FULL_SUMMARY: SummaryPiece[] = [
  { text: 'Maison de 79 m²' },
  { text: 'construite en 2000' },
  { lead: 'quartier ', text: 'Le Château', href: '/quartiers/310440104' },
  { text: 'Balma', href: '/communes/31044' },
];

const SUGGESTION: AddressSuggestion = {
  id: '31044_1490_00014',
  label: '14 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.495622,
  latitude: 43.614343,
};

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

function trigger(): HTMLElement {
  return screen.getByRole('button', { name: 'Rechercher une adresse' });
}

function cross(): HTMLElement {
  return screen.getByRole('button', { name: 'Fermer' });
}

function field(): HTMLInputElement {
  return screen.getByRole<HTMLInputElement>('searchbox');
}

function openSearch(): HTMLElement {
  const opener = trigger();
  fireEvent.click(opener);
  return opener;
}

function outsideButton(): HTMLButtonElement {
  return screen.getByRole('button', { name: 'Copier le lien' });
}

function stubSuggestions(): ReturnType<typeof vi.fn<typeof fetch>> {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValue(Response.json({ suggestions: [SUGGESTION] }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function stubClipboard(writeText: () => Promise<void>): void {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  });
}

function type(value: string): void {
  fireEvent.change(field(), { target: { value } });
}

describe('AddressHeader search', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    push.mockReset();
  });

  it('opens the search in the header from the magnifier, with an empty field focused and the title masked', () => {
    renderHeader();
    openSearch();

    expect(cross()).toBeDefined();
    expect(field().value).toBe('');
    expect(document.activeElement).toBe(field());
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(field().closest('[inert]')).toBeNull();
  });

  it('masks the title alone when the sheet has no summary', () => {
    renderHeader([]);
    openSearch();

    expect(screen.getByRole('heading', { level: 1 }).className).toContain(
      'invisible',
    );
    expect(screen.queryByRole('paragraph')).toBeNull();
  });

  it('masks the title and the summary, their links included, while the search is open', () => {
    renderHeader();
    openSearch();

    expect(screen.getByRole('heading', { level: 1 }).className).toContain(
      'invisible',
    );
    expect(screen.getByRole('paragraph').className).toContain('invisible');
  });

  it('unmasks the title and the summary when the search closes', () => {
    renderHeader();
    openSearch();

    fireEvent.click(cross());

    expect(trigger()).toBeDefined();
    expect(screen.getByRole('heading', { level: 1 }).className).not.toContain(
      'invisible',
    );
    expect(screen.getByRole('paragraph').className).not.toContain('invisible');
    expect(field().value).toBe('');
  });

  it('replaces the magnifier with the Fermer cross in place while the search is open', () => {
    renderHeader();
    const opener = openSearch();

    expect(cross()).toBeDefined();

    fireEvent.click(cross());

    expect(document.activeElement).toBe(opener);
    expect(trigger()).toBeDefined();
  });

  it('announces the open state on the magnifier and on the cross', () => {
    renderHeader();

    expect(trigger().getAttribute('aria-expanded')).toBe('false');

    openSearch();

    expect(cross().getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(cross());

    expect(trigger().getAttribute('aria-expanded')).toBe('false');
  });

  it('expands the field from the magnifier towards the left, at once when animations are reduced', () => {
    renderHeader();
    const wrapper = () => field().parentElement as HTMLElement;

    expect(wrapper().className).toContain('w-0');
    expect(wrapper().className).toContain('transition-[width]');
    expect(wrapper().className).toContain('duration-200');
    expect(wrapper().className).toContain('motion-reduce:transition-none');

    openSearch();

    expect(wrapper().className).toContain('w-full');
  });

  it('closes the search with Escape from the field and gives the focus back to the magnifier', () => {
    renderHeader();
    const opener = openSearch();

    fireEvent.keyDown(field(), { key: 'Escape' });

    expect(document.activeElement).toBe(opener);
    expect(field().closest('[inert]')).not.toBeNull();
  });

  it('closes the search with Escape from a suggestion', async () => {
    stubSuggestions();
    renderHeader();
    const opener = openSearch();
    type('14 rue');

    const suggestion = await screen.findByRole('button', {
      name: SUGGESTION.label,
    });
    fireEvent.keyDown(suggestion, { key: 'Escape' });

    expect(document.activeElement).toBe(opener);
    expect(field().value).toBe('');
  });

  it('closes the search with a single Escape from the cross', () => {
    renderHeader();
    const opener = openSearch();

    fireEvent.keyDown(cross(), { key: 'Escape' });

    expect(document.activeElement).toBe(opener);
    expect(field().closest('[inert]')).not.toBeNull();
  });

  it('closes the search on a click outside and lets the target act at once', () => {
    renderHeader();
    openSearch();

    fireEvent.pointerDown(outsideButton());

    expect(field().closest('[inert]')).not.toBeNull();
    expect(trigger()).toBeDefined();
    fireEvent.click(outsideButton());
    expect(screen.queryByText('Lien copié')).toBeNull();
  });

  it('leaves the copy message when the outside click was the copy button', async () => {
    stubClipboard(() => Promise.resolve());
    renderHeader();
    openSearch();

    fireEvent.pointerDown(outsideButton());
    fireEvent.click(outsideButton());

    expect(await screen.findByText('Lien copié')).toBeDefined();
    expect(field().closest('[inert]')).not.toBeNull();
  });

  it('closes the search when the focus moves to another element of the sheet, without taking it back', () => {
    renderHeader();
    openSearch();
    const copy = outsideButton();

    act(() => copy.focus());

    expect(document.activeElement).toBe(copy);
    expect(field().closest('[inert]')).not.toBeNull();
    expect(trigger()).toBeDefined();
  });
});
