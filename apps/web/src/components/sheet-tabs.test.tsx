import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SheetTabs } from './sheet-tabs';

const ENTRIES = [
  { id: 'energie', label: 'Énergie' },
  { id: 'batiment', label: 'Bâtiment' },
  { id: 'risques', label: 'Risques' },
  { id: 'quartier', label: 'Quartier' },
  { id: 'references', label: 'Références' },
];

const STRIP_WIDTH = 300;
const TAB_STEP = 100;
const TAB_WIDTH = 80;

function renderStrip(selected: string) {
  const view = render(
    <SheetTabs
      entries={ENTRIES}
      selected={selected}
      onChoose={() => undefined}
    />,
  );
  return {
    strip: screen.getByRole('tablist'),
    select: (id: string) =>
      view.rerender(
        <SheetTabs
          entries={ENTRIES}
          selected={id}
          onChoose={() => undefined}
        />,
      ),
  };
}

function stubStripBoxes(): void {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function box(this: Element) {
      const strip = this.closest('[role="tablist"]');
      if (this === strip) return new DOMRect(0, 0, STRIP_WIDTH, 40);
      const index = ENTRIES.findIndex(({ id }) => this.id === `${id}-tab`);
      const left = index * TAB_STEP - (strip?.scrollLeft ?? 0);
      return new DOMRect(left, 0, TAB_WIDTH, 40);
    },
  );
}

describe('SheetTabs', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('scrolls the strip to a selected tab past its right edge, without moving the page', () => {
    stubStripBoxes();
    const scrollBy = vi.spyOn(window, 'scrollBy');
    const scrollTo = vi.spyOn(window, 'scrollTo');
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView');

    const { strip } = renderStrip('references');

    expect(strip.scrollLeft).toBe(4 * TAB_STEP + TAB_WIDTH - STRIP_WIDTH);
    expect(scrollBy).not.toHaveBeenCalled();
    expect(scrollTo).not.toHaveBeenCalled();
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('scrolls the strip back to a selected tab past its left edge', () => {
    stubStripBoxes();
    const { strip, select } = renderStrip('references');

    select('batiment');

    expect(strip.scrollLeft).toBe(TAB_STEP);
  });

  it('marks the chosen tab as a full ink pill with white text', () => {
    renderStrip('risques');

    const chosen = screen.getByRole('tab', { name: 'Risques' });
    expect(chosen.getAttribute('aria-selected')).toBe('true');
    expect(chosen.className.split(' ')).toEqual(
      expect.arrayContaining([
        'rounded-full',
        'aria-selected:bg-foreground',
        'aria-selected:text-surface-raised',
      ]),
    );
    expect(
      screen
        .getByRole('tab', { name: 'Énergie' })
        .getAttribute('aria-selected'),
    ).toBe('false');
  });

  it('leaves the strip as it is when the selected tab is in view', () => {
    stubStripBoxes();
    const { strip, select } = renderStrip('energie');

    select('risques');

    expect(strip.scrollLeft).toBe(0);
  });
});
