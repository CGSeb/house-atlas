import type { AddressSuggestion } from '@house-atlas/shared';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AddressSearch } from './address-search';

const floreal = {
  id: '31044_0329_00012',
  label: '12 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.5,
  latitude: 43.6,
};
const aufrery = {
  id: '31044_0092_00012',
  label: "12 Passage d'Aufrery, 31130 Balma",
  rnbId: null,
  longitude: 1.49,
  latitude: 43.61,
};

const ignore = (): void => undefined;

const field = (): HTMLElement =>
  screen.getByRole('searchbox', { name: 'Rechercher une adresse' });

const suggestion = ({ label }: { label: string }): HTMLElement =>
  screen.getByRole('button', { name: label });

const list = (): HTMLElement | null =>
  screen.queryByRole('list', { name: 'Adresses proposées' });

const type = (value: string): void => {
  fireEvent.change(field(), { target: { value } });
};

const press = (key: string): void => {
  if (document.activeElement !== null) {
    fireEvent.keyDown(document.activeElement, { key });
  }
};

function stubSuggestions(): ReturnType<typeof vi.fn<typeof fetch>> {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockImplementation(() =>
      Promise.resolve(Response.json({ suggestions: [floreal, aufrery] })),
    );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

async function renderWithSuggestions() {
  const fetchMock = stubSuggestions();
  const onSelect = vi.fn<(chosen: AddressSuggestion) => void>();
  render(<AddressSearch onSelect={onSelect} />);
  field().focus();
  type('12 rue');
  await screen.findByRole('button', { name: floreal.label });
  return { onSelect, fetchMock };
}

describe('AddressSearch', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('waits for 3 characters before searching', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const fetchMock = stubSuggestions();
    render(<AddressSearch onSelect={ignore} />);
    type('12');
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(list()).toBeNull();
  });

  it('searches once the typing pauses and announces the count', async () => {
    const { fetchMock } = await renderWithSuggestions();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      '/addresses/search?q=12+rue',
      expect.anything(),
    );
    expect(screen.getByRole('status').textContent).toBe('2 adresses proposées');
  });

  it('walks through the suggestions with the arrow keys, both ways', async () => {
    await renderWithSuggestions();
    press('ArrowDown');
    expect(document.activeElement).toBe(suggestion(floreal));
    expect(suggestion(floreal).className).toContain(
      'focus:bg-surface-sunken focus:text-accent',
    );
    press('ArrowDown');
    expect(document.activeElement).toBe(suggestion(aufrery));
    press('ArrowDown');
    expect(document.activeElement).toBe(suggestion(floreal));
    press('ArrowUp');
    expect(document.activeElement).toBe(field());
  });

  it('goes back up through the suggestions', async () => {
    await renderWithSuggestions();
    press('ArrowUp');
    expect(document.activeElement).toBe(suggestion(aufrery));
    press('ArrowUp');
    expect(document.activeElement).toBe(suggestion(floreal));
  });

  it('chooses a suggestion and gives the focus back to the field', async () => {
    const { onSelect } = await renderWithSuggestions();
    fireEvent.click(suggestion(aufrery));
    expect(onSelect).toHaveBeenCalledWith(aufrery);
    expect(field()).toHaveProperty('value', aufrery.label);
    expect(list()).toBeNull();
    expect(document.activeElement).toBe(field());
  });

  it('closes the list with Escape, then clears the field', async () => {
    await renderWithSuggestions();
    press('Escape');
    expect(list()).toBeNull();
    expect(field()).toHaveProperty('value', '12 rue');
    press('Escape');
    expect(field()).toHaveProperty('value', '');
  });

  it('leaves a suggestion with Escape', async () => {
    await renderWithSuggestions();
    press('ArrowDown');
    press('Escape');
    expect(list()).toBeNull();
    expect(document.activeElement).toBe(field());
  });

  it('closes the list when the focus leaves the search', async () => {
    await renderWithSuggestions();
    fireEvent.blur(field());
    expect(list()).toBeNull();
  });

  it('keeps the list and the focus when the window loses focus', async () => {
    await renderWithSuggestions();
    press('ArrowDown');
    vi.spyOn(document, 'hasFocus').mockReturnValue(false);
    fireEvent.blur(suggestion(floreal));
    expect(list()).not.toBeNull();
    expect(document.activeElement).toBe(suggestion(floreal));
    vi.restoreAllMocks();
  });

  it('reopens the list when the field is clicked', async () => {
    await renderWithSuggestions();
    press('Escape');
    fireEvent.click(field());
    expect(
      await screen.findByRole('button', { name: floreal.label }),
    ).toBeDefined();
  });

  it('chooses the first suggestion with Enter in the field', async () => {
    const { onSelect } = await renderWithSuggestions();
    press('Enter');
    expect(onSelect).toHaveBeenCalledWith(floreal);
  });

  it('keeps the list while the focus moves to a suggestion', async () => {
    await renderWithSuggestions();
    fireEvent.blur(field(), { relatedTarget: suggestion(floreal) });
    expect(list()).not.toBeNull();
  });

  it('reopens the list with the down arrow', async () => {
    await renderWithSuggestions();
    press('Escape');
    press('ArrowDown');
    expect(
      await screen.findByRole('button', { name: floreal.label }),
    ).toBeDefined();
  });

  it('says when no address matches', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(Response.json({ suggestions: [] })),
    );
    render(<AddressSearch onSelect={ignore} />);
    type('zzz');
    expect(screen.getByRole('status').textContent).toBe('Recherche en cours…');
    await waitFor(() => {
      expect(screen.getByRole('status').textContent).toBe(
        'Aucune adresse trouvée',
      );
    });
  });

  it('explains that the search is unavailable when the API fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(null, { status: 502 })),
    );
    render(<AddressSearch onSelect={ignore} />);
    type('balma');
    await waitFor(() => {
      expect(screen.getByRole('status').textContent).toContain(
        'La carte reste utilisable',
      );
    });
  });

  it('starts from the addresses the map wrote, until the user types', () => {
    stubSuggestions();
    render(
      <AddressSearch
        onSelect={ignore}
        prefill={{ query: floreal.label, hint: '+2 adresses' }}
      />,
    );
    expect(field()).toHaveProperty('value', floreal.label);
    expect(field().getAttribute('aria-describedby')).not.toBeNull();
    expect(screen.getByText('(+2 adresses)')).toBeDefined();
    type('12 rue');
    expect(screen.queryByText('(+2 adresses)')).toBeNull();
    expect(field().getAttribute('aria-describedby')).toBeNull();
  });
});
