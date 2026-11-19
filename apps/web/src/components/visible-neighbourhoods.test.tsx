import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VisibleNeighbourhoods } from './visible-neighbourhoods';

const many = Array.from({ length: 80 }, (_, index) => ({
  code: String(310440100 + index),
  name: `Quartier ${String(index + 1).padStart(2, '0')}`,
  commune: 'Toulouse',
}));

const button = (name: string): HTMLElement =>
  screen.getByRole('button', { name: `${name} – Toulouse` });

const tabStops = (): HTMLElement[] =>
  screen
    .getAllByRole('button')
    .filter((element) => element.getAttribute('tabindex') === '0');

describe('VisibleNeighbourhoods', () => {
  afterEach(cleanup);

  it('lists every neighbourhood in view, however many, with its commune', () => {
    render(
      <VisibleNeighbourhoods
        neighbourhoods={many}
        selectedCode={null}
        onSelect={vi.fn<(code: string) => void>()}
      />,
    );
    expect(screen.getAllByRole('button')).toHaveLength(80);
    expect(button('Quartier 80')).toBeDefined();
    expect(screen.queryByText(/zoomez/)).toBeNull();
  });

  it('is a single tab stop walked with the arrow keys, Home and End', () => {
    render(
      <VisibleNeighbourhoods
        neighbourhoods={many}
        selectedCode={null}
        onSelect={vi.fn<(code: string) => void>()}
      />,
    );
    expect(tabStops()).toEqual([button('Quartier 01')]);

    fireEvent.keyDown(button('Quartier 01'), { key: 'ArrowDown' });
    expect(document.activeElement).toBe(button('Quartier 02'));
    expect(tabStops()).toEqual([button('Quartier 02')]);

    fireEvent.keyDown(button('Quartier 02'), { key: 'End' });
    expect(document.activeElement).toBe(button('Quartier 80'));
    fireEvent.keyDown(button('Quartier 80'), { key: 'ArrowDown' });
    expect(document.activeElement).toBe(button('Quartier 80'));

    fireEvent.keyDown(button('Quartier 80'), { key: 'Home' });
    expect(document.activeElement).toBe(button('Quartier 01'));
    fireEvent.keyDown(button('Quartier 01'), { key: 'ArrowUp' });
    expect(document.activeElement).toBe(button('Quartier 01'));
  });

  it('marks the selected neighbourhood as current and makes it the tab stop', () => {
    const onSelect = vi.fn<(code: string) => void>();
    render(
      <VisibleNeighbourhoods
        neighbourhoods={many}
        selectedCode="310440104"
        onSelect={onSelect}
      />,
    );
    expect(button('Quartier 05').getAttribute('aria-current')).toBe('true');
    expect(button('Quartier 05').hasAttribute('aria-pressed')).toBe(false);
    expect(tabStops()).toEqual([button('Quartier 05')]);

    fireEvent.click(button('Quartier 05'));
    expect(onSelect).toHaveBeenCalledWith('310440104');
  });
});
