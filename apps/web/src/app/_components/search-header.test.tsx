import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SearchHeader } from './search-header';

const push = vi.hoisted(() => vi.fn<(href: string) => void>());

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

const SUGGESTION = {
  id: '31044_1490_00014',
  label: '14 Rue Floréal, 31130 Balma',
  rnbId: null,
  longitude: 1.495622,
  latitude: 43.614343,
};

describe('SearchHeader', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('opens the sheet of the address chosen in the search', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(Response.json({ suggestions: [SUGGESTION] })),
    );
    render(<SearchHeader />);

    fireEvent.change(
      screen.getByRole('searchbox', { name: 'Rechercher une adresse' }),
      { target: { value: '14 rue floréal' } },
    );
    fireEvent.click(
      await screen.findByRole('button', { name: SUGGESTION.label }),
    );

    expect(push).toHaveBeenCalledWith('/habitations/31044_1490_00014');
  });
});
