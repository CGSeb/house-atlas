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

const field = (): HTMLElement =>
  screen.getByRole('searchbox', { name: 'Rechercher une adresse' });

const openButton = (): HTMLElement =>
  screen.getByRole('button', { name: 'Ouvrir la maison' });

const list = (): HTMLElement | null =>
  screen.queryByRole('list', { name: 'Adresses proposées' });

const status = (): string | null => screen.getByRole('status').textContent;

const type = (value: string): void => {
  fireEvent.change(field(), { target: { value } });
};

function answering(response: () => Promise<Response>) {
  const fetchMock = vi.fn<typeof fetch>(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const withSuggestions = () =>
  answering(() =>
    Promise.resolve(Response.json({ suggestions: [floreal, aufrery] })),
  );

function renderSearch() {
  const onSelect = vi.fn<(chosen: AddressSuggestion) => void>();
  render(
    <AddressSearch
      size="large"
      submitLabel="Ouvrir la maison"
      onSelect={onSelect}
    />,
  );
  field().focus();
  return onSelect;
}

function pressOpenFromTheButton(): void {
  openButton().focus();
  fireEvent.click(openButton());
}

describe('AddressSearch with its open button', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('shows its label above the field and a filled button', () => {
    withSuggestions();
    renderSearch();

    const label = screen.getByText('Rechercher une adresse', {
      selector: 'label',
    });
    expect(label.className).not.toContain('sr-only');
    expect(
      label.compareDocumentPosition(field()) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(openButton().className).toContain('bg-foreground');
  });

  it('opens the first suggestion shown', async () => {
    withSuggestions();
    const onSelect = renderSearch();
    type('12 rue');
    await screen.findByRole('button', { name: floreal.label });

    pressOpenFromTheButton();

    expect(onSelect).toHaveBeenCalledExactlyOnceWith(floreal);
  });

  it('keeps the list while the focus moves to the button, by keyboard or mouse', async () => {
    withSuggestions();
    renderSearch();
    type('12 rue');
    await screen.findByRole('button', { name: floreal.label });

    fireEvent.blur(field(), { relatedTarget: openButton() });
    expect(list()).not.toBeNull();
    expect(fireEvent.mouseDown(openButton())).toBe(false);
    expect(list()).not.toBeNull();
  });

  it('puts the cursor back in the field while the search runs, and opens nothing', () => {
    withSuggestions();
    const onSelect = renderSearch();
    type('12 rue');

    pressOpenFromTheButton();

    expect(onSelect).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(field());
    expect(status()).toBe('Recherche en cours…');
  });

  it.each([
    [
      'no address matches',
      () => Promise.resolve(Response.json({ suggestions: [] })),
      'Aucune adresse trouvée',
    ],
    [
      'the search fails',
      () => Promise.resolve(new Response(null, { status: 502 })),
      "La recherche d'adresse est indisponible pour le moment. La carte reste utilisable.",
    ],
  ])(
    'puts the cursor back in the field when %s, and keeps the message',
    async (_, response, message) => {
      answering(response);
      const onSelect = renderSearch();
      type('zzz');
      await waitFor(() => {
        expect(status()).toBe(message);
      });

      pressOpenFromTheButton();

      expect(onSelect).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(field());
      expect(status()).toBe(message);
    },
  );

  it('reopens a closed list without opening any sheet', async () => {
    withSuggestions();
    const onSelect = renderSearch();
    type('12 rue');
    await screen.findByRole('button', { name: floreal.label });
    fireEvent.keyDown(field(), { key: 'Escape' });
    expect(list()).toBeNull();

    pressOpenFromTheButton();

    expect(document.activeElement).toBe(field());
    expect(
      await screen.findByRole('button', { name: floreal.label }),
    ).toBeDefined();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it.each([
    ['empty', ''],
    ['shorter than 3 characters', '12'],
  ])(
    'puts the cursor in the field when it is %s, and searches nothing',
    async (_, text) => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      const fetchMock = withSuggestions();
      const onSelect = renderSearch();
      type(text);
      fireEvent.keyDown(field(), { key: 'Escape' });

      pressOpenFromTheButton();
      await act(() => vi.advanceTimersByTimeAsync(1000));

      expect(document.activeElement).toBe(field());
      expect(onSelect).not.toHaveBeenCalled();
      expect(fetchMock).not.toHaveBeenCalled();
      expect(status()).toBe('');
    },
  );

  it('still chooses the first suggestion with Enter in the field', async () => {
    withSuggestions();
    const onSelect = renderSearch();
    type('12 rue');
    await screen.findByRole('button', { name: floreal.label });

    fireEvent.keyDown(field(), { key: 'Enter' });

    expect(onSelect).toHaveBeenCalledExactlyOnceWith(floreal);
  });
});
