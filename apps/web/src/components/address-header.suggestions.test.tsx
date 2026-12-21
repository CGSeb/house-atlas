import type { AddressSuggestion } from '@house-atlas/shared';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useOpenDwelling } from '@/lib/use-open-dwelling';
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
function OpeningHeader() {
  return (
    <AddressHeader
      address={ADDRESS}
      summary={FULL_SUMMARY}
      position={POSITION}
      onSelectAddress={useOpenDwelling()}
    />
  );
}

function trigger(): HTMLElement {
  return screen.getByRole('button', { name: 'Rechercher une adresse' });
}

function field(): HTMLInputElement {
  return screen.getByRole<HTMLInputElement>('searchbox');
}

function openSearch(): HTMLElement {
  const opener = trigger();
  fireEvent.click(opener);
  return opener;
}

function stubSuggestions(): ReturnType<typeof vi.fn<typeof fetch>> {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValue(Response.json({ suggestions: [SUGGESTION] }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function type(value: string): void {
  fireEvent.change(field(), { target: { value } });
}

describe('AddressHeader suggestions', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    push.mockReset();
  });

  it('shows nothing before 3 characters, trimmed at both ends', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const fetchMock = stubSuggestions();
    renderHeader();
    openSearch();

    type('14 ');
    await act(() => vi.advanceTimersByTimeAsync(1000));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByRole('list')).toBeNull();
    expect(screen.queryByText('Recherche en cours…')).toBeNull();
  });

  it('announces the search while it runs, then the suggestions just under the field', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    let resolveSearch: (value: Response) => void = () => undefined;
    const fetchMock = vi.fn<typeof fetch>(
      () =>
        new Promise<Response>((resolve) => {
          resolveSearch = resolve;
        }),
    );
    vi.stubGlobal('fetch', fetchMock);
    renderHeader();
    openSearch();
    type('14 rue');

    expect(screen.getByText('Recherche en cours…')).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
    await act(() => vi.advanceTimersByTimeAsync(200));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await act(async () => {
      resolveSearch(Response.json({ suggestions: [SUGGESTION] }));
    });

    const suggestion = screen.getByRole('button', { name: SUGGESTION.label });
    expect(
      suggestion.closest('[aria-label="Adresses proposées"]'),
    ).not.toBeNull();
  });

  it('says when no address is found', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(Response.json({ suggestions: [] })),
    );
    renderHeader();
    openSearch();
    type('14 rue');

    expect(await screen.findByText('Aucune adresse trouvée')).toBeDefined();
  });

  it('says when the search is unavailable', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(null, { status: 503 })),
    );
    renderHeader();
    openSearch();
    type('14 rue');

    expect(
      await screen.findByText(
        "La recherche d'adresse est indisponible pour le moment. La carte reste utilisable.",
      ),
    ).toBeDefined();
  });

  it('opens the sheet of the chosen address and closes the search, focus back to the magnifier', async () => {
    stubSuggestions();
    render(<OpeningHeader />);
    const opener = openSearch();
    type('14 rue');

    const suggestion = await screen.findByRole('button', {
      name: SUGGESTION.label,
    });
    fireEvent.click(suggestion);

    expect(push).toHaveBeenCalledWith('/habitations/31044_1490_00014');
    expect(document.activeElement).toBe(opener);
    expect(field().value).toBe('');
  });

  it('chooses the first suggestion with Enter from the field', async () => {
    stubSuggestions();
    render(<OpeningHeader />);
    openSearch();
    type('14 rue');

    await screen.findByRole('button', { name: SUGGESTION.label });
    fireEvent.keyDown(field(), { key: 'Enter' });

    expect(push).toHaveBeenCalledWith('/habitations/31044_1490_00014');
  });

  it('leaves Enter without effect while no suggestion is shown', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    stubSuggestions();
    render(<OpeningHeader />);
    openSearch();
    type('14');

    fireEvent.keyDown(field(), { key: 'Enter' });
    await act(() => vi.advanceTimersByTimeAsync(1000));

    expect(push).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(field());
    expect(field().value).toBe('14');
  });

  it('walks through the suggestions with the arrow keys, both ways', async () => {
    stubSuggestions();
    const second: AddressSuggestion = {
      ...SUGGESTION,
      id: '31044_0329_00012',
      label: '12 Rue Floréal, 31130 Balma',
    };
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(
          Response.json({ suggestions: [SUGGESTION, second] }),
        ),
    );
    renderHeader();
    openSearch();
    type('14 rue');

    await screen.findByRole('button', { name: SUGGESTION.label });
    const press = (key: string): void => {
      if (document.activeElement !== null) {
        fireEvent.keyDown(document.activeElement, { key });
      }
    };
    press('ArrowDown');
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: SUGGESTION.label }),
    );
    press('ArrowDown');
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: second.label }),
    );
    press('ArrowDown');
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: SUGGESTION.label }),
    );
    press('ArrowUp');
    expect(document.activeElement).toBe(field());
  });

  it('keeps a late answer from reopening anything, even after a new opening', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    let resolveSearch: (value: Response) => void = () => undefined;
    const fetchMock = vi.fn<typeof fetch>(
      () =>
        new Promise<Response>((resolve) => {
          resolveSearch = resolve;
        }),
    );
    vi.stubGlobal('fetch', fetchMock);
    renderHeader();
    openSearch();
    type('14 rue');

    expect(screen.getByText('Recherche en cours…')).toBeDefined();
    await act(() => vi.advanceTimersByTimeAsync(200));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(field(), { key: 'Escape' });
    await act(async () => {
      resolveSearch(Response.json({ suggestions: [SUGGESTION] }));
    });

    expect(field().closest('[inert]')).not.toBeNull();
    expect(screen.queryByRole('list')).toBeNull();
    expect(screen.queryByText('Recherche en cours…')).toBeNull();

    openSearch();

    expect(field().value).toBe('');
    expect(screen.queryByRole('list')).toBeNull();
    expect(screen.queryByText('Recherche en cours…')).toBeNull();
  });

  it('changes neither the URL nor the sheet state while the search opens, types and cancels', () => {
    render(<OpeningHeader />);
    const title = document.title;

    openSearch();
    type('14 rue');
    fireEvent.keyDown(field(), { key: 'Escape' });

    expect(push).not.toHaveBeenCalled();
    expect(document.title).toBe(title);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
