import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NO_FILTER } from '@/lib/map-filters';
import { MapFilters } from './map-filters';

const labels = (): HTMLElement =>
  screen.getByRole('group', { name: 'Étiquette énergie' });

const toggle = (name: string): HTMLElement =>
  within(labels()).getByRole('button', { name });

describe('MapFilters', () => {
  afterEach(cleanup);

  it('shows each label from A to G and the buildings without one as toggle buttons', () => {
    render(<MapFilters filters={NO_FILTER} onChange={vi.fn<() => void>()} />);
    const buttons = within(labels()).getAllByRole('button');
    expect(buttons.map((button) => button.textContent)).toEqual([
      'A',
      'B',
      'C',
      'D',
      'E',
      'F',
      'G',
      'Sans DPE publié',
    ]);
    expect(
      buttons.every((button) => button.getAttribute('aria-pressed') === 'true'),
    ).toBe(true);
    expect(toggle('Sans DPE publié').style.backgroundColor).not.toBe('');
  });

  it('isolates the clicked label when every label is selected', () => {
    const onChange = vi.fn<(filters: typeof NO_FILTER) => void>();
    const { rerender } = render(
      <MapFilters filters={NO_FILTER} onChange={onChange} />,
    );
    fireEvent.click(toggle('D'));
    expect(onChange).toHaveBeenLastCalledWith({ ...NO_FILTER, labels: ['D'] });
    rerender(
      <MapFilters
        filters={onChange.mock.lastCall?.[0] ?? NO_FILTER}
        onChange={onChange}
      />,
    );
    expect(toggle('D').getAttribute('aria-pressed')).toBe('true');
    expect(toggle('A').getAttribute('aria-pressed')).toBe('false');
    expect(toggle('Sans DPE publié').getAttribute('aria-pressed')).toBe(
      'false',
    );
  });

  it('adds an inactive label to a partial selection', () => {
    const onChange = vi.fn<(filters: typeof NO_FILTER) => void>();
    render(
      <MapFilters
        filters={{ ...NO_FILTER, labels: ['F'] }}
        onChange={onChange}
      />,
    );
    fireEvent.click(toggle('G'));
    expect(onChange).toHaveBeenLastCalledWith({
      ...NO_FILTER,
      labels: ['F', 'G'],
    });
  });

  it('removes an active label while another remains, and reactivates all eight from the sole one', () => {
    const onChange = vi.fn<(filters: typeof NO_FILTER) => void>();
    const { rerender } = render(
      <MapFilters
        filters={{ ...NO_FILTER, labels: ['F', 'G'] }}
        onChange={onChange}
      />,
    );
    fireEvent.click(toggle('F'));
    expect(onChange.mock.lastCall?.[0].labels).toEqual(['G']);
    rerender(
      <MapFilters
        filters={onChange.mock.lastCall?.[0] ?? NO_FILTER}
        onChange={onChange}
      />,
    );
    fireEvent.click(toggle('G'));
    expect(onChange.mock.lastCall?.[0].labels).toEqual([...NO_FILTER.labels]);
  });

  it('keeps an empty label selection until the first click, which selects only it', () => {
    const onChange = vi.fn<(filters: typeof NO_FILTER) => void>();
    render(
      <MapFilters filters={{ ...NO_FILTER, labels: [] }} onChange={onChange} />,
    );
    fireEvent.click(toggle('Sans DPE publié'));
    expect(onChange).toHaveBeenLastCalledWith({
      ...NO_FILTER,
      labels: ['aucun'],
    });
  });

  it('opens the construction periods from its Filtres button', () => {
    const onChange = vi.fn<(filters: typeof NO_FILTER) => void>();
    render(<MapFilters filters={NO_FILTER} onChange={onChange} />);
    const button = screen.getByRole('button', { name: 'Filtres' });
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('checkbox')).toBeNull();
    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(
      document.getElementById(button.getAttribute('aria-controls') ?? ''),
    ).not.toBeNull();
    expect(
      screen.getByText(/Les bâtiments sans DPE publié sont en blanc cassé/),
    ).toBeDefined();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Avant 1949' }));
    expect(onChange.mock.lastCall?.[0].periods).not.toContain('avant-1949');
    fireEvent.click(button);
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  it('explains the heights of the 3D view after the source of the diagnoses', () => {
    render(<MapFilters filters={NO_FILTER} onChange={() => undefined} />);
    fireEvent.click(screen.getByRole('button', { name: 'Filtres' }));
    const source = screen.getByText('Source : DPE publiés par l’ADEME.');
    const heights = source.nextElementSibling;
    expect(heights?.textContent).toBe(
      'En vue 3D, chaque bâtiment monte à sa hauteur, d’après la Base de données nationale des bâtiments (BDNB). Sans hauteur connue, elle est estimée à 3 m par niveau ; sans l’un ni l’autre, le bâtiment reste à plat.',
    );
  });

  it('resets the active filters', () => {
    const onChange = vi.fn<(filters: typeof NO_FILTER) => void>();
    render(
      <MapFilters
        filters={{ ...NO_FILTER, periods: ['inconnue'] }}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Filtres' }));
    expect(
      screen.getByRole('checkbox', { name: 'Année inconnue' }),
    ).toHaveProperty('checked', true);
    fireEvent.click(screen.getByRole('button', { name: 'Tout afficher' }));
    expect(onChange).toHaveBeenLastCalledWith(NO_FILTER);
  });

  it('hides the reset while every building is shown', () => {
    render(<MapFilters filters={NO_FILTER} onChange={vi.fn<() => void>()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Filtres' }));
    expect(screen.queryByRole('button', { name: 'Tout afficher' })).toBeNull();
  });

  it('says why the map is empty when a group has nothing chosen', () => {
    const message =
      'Aucun bâtiment affiché : choisissez au moins une étiquette et une période.';
    const { rerender } = render(
      <MapFilters filters={NO_FILTER} onChange={vi.fn<() => void>()} />,
    );
    expect(screen.queryByText(message)).toBeNull();
    rerender(
      <MapFilters
        filters={{ ...NO_FILTER, labels: [] }}
        onChange={vi.fn<() => void>()}
      />,
    );
    expect(screen.getByRole('status').textContent).toBe(message);
  });

  it('says to zoom in below neighbourhood zoom', () => {
    const { rerender } = render(
      <MapFilters filters={NO_FILTER} onChange={vi.fn<() => void>()} />,
    );
    expect(screen.queryByText('Zoomez pour voir les bâtiments')).toBeNull();
    rerender(
      <MapFilters
        filters={NO_FILTER}
        onChange={vi.fn<() => void>()}
        view="overview"
      />,
    );
    expect(screen.getByText('Zoomez pour voir les bâtiments')).toBeDefined();
  });

  it('tells the map area where the bar ends, so the map controls go under it', () => {
    const area = createRef<HTMLDivElement>();
    render(
      <div ref={area}>
        <MapFilters
          filters={NO_FILTER}
          onChange={vi.fn<() => void>()}
          area={area}
        />
      </div>,
    );
    expect(area.current?.style.getPropertyValue('--legend-bottom')).toBe('8px');
  });
});
