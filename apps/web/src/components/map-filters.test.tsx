import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NO_FILTER } from '@/lib/map-filters';
import { MapFilters } from './map-filters';

const checkbox = (name: string): HTMLElement =>
  screen.getByRole('checkbox', { name });

describe('MapFilters', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('explains the colors of the labels and the grey of buildings without one', () => {
    render(<MapFilters filters={NO_FILTER} onChange={vi.fn<() => void>()} />);
    expect(
      screen.getByRole('group', { name: 'Étiquette énergie (DPE)' }),
    ).toBeDefined();
    expect(
      screen.getByText(/Les bâtiments sans DPE publié sont en gris/),
    ).toBeDefined();
    expect(checkbox('Sans DPE publié')).toHaveProperty('checked', true);
    expect(screen.queryByRole('button', { name: 'Tout afficher' })).toBeNull();
  });

  it('switches a label or a period off', () => {
    const onChange = vi.fn<(filters: typeof NO_FILTER) => void>();
    render(<MapFilters filters={NO_FILTER} onChange={onChange} />);
    fireEvent.click(checkbox('D'));
    expect(onChange).toHaveBeenLastCalledWith({
      ...NO_FILTER,
      labels: ['A', 'B', 'C', 'E', 'F', 'G', 'aucun'],
    });
    fireEvent.click(checkbox('Avant 1949'));
    expect(onChange.mock.lastCall?.[0].periods).not.toContain('avant-1949');
  });

  it('shows the active filters and resets them', () => {
    const onChange = vi.fn<(filters: typeof NO_FILTER) => void>();
    render(
      <MapFilters
        filters={{ labels: ['A'], periods: ['inconnue'] }}
        onChange={onChange}
      />,
    );
    expect(checkbox('A')).toHaveProperty('checked', true);
    expect(checkbox('B')).toHaveProperty('checked', false);
    expect(checkbox('1975 à 2000')).toHaveProperty('checked', false);
    fireEvent.click(screen.getByRole('button', { name: 'Tout afficher' }));
    expect(onChange).toHaveBeenCalledWith(NO_FILTER);
  });

  it('folds and unfolds the legend', () => {
    render(<MapFilters filters={NO_FILTER} onChange={vi.fn<() => void>()} />);
    const toggle = screen.getByRole('button', { name: 'Légende et filtres' });
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('checkbox', { name: 'A' })).toBeNull();
    fireEvent.click(toggle);
    expect(checkbox('A')).toBeDefined();
  });

  it('starts folded on a narrow screen and unfolds on demand', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    render(<MapFilters filters={NO_FILTER} onChange={vi.fn<() => void>()} />);
    const toggle = screen.getByRole('button', { name: 'Légende et filtres' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('checkbox', { name: 'A' })).toBeNull();
    fireEvent.click(toggle);
    expect(checkbox('A')).toBeDefined();
  });

  it('says why the map is empty when a group has no box checked', () => {
    const message = /Aucun bâtiment affiché/;
    const { rerender } = render(
      <MapFilters filters={NO_FILTER} onChange={vi.fn<() => void>()} />,
    );
    expect(screen.getByRole('status').textContent).toBe('');
    rerender(
      <MapFilters
        filters={{ ...NO_FILTER, periods: [] }}
        onChange={vi.fn<() => void>()}
      />,
    );
    expect(screen.getByRole('status').textContent).toMatch(message);
  });

  it('says to zoom in while the map shows neighbourhoods', () => {
    render(
      <MapFilters
        filters={NO_FILTER}
        onChange={vi.fn<() => void>()}
        buildingsShown={false}
      />,
    );
    expect(screen.getByText(/Zoomez pour voir les bâtiments/)).toBeDefined();
  });
});
