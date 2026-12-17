import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  type MockInstance,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { SheetLayout } from './sheet-layout';

const TABS = [
  { id: 'energie', label: 'Énergie', panel: <p>Bloc énergie</p> },
  { id: 'risques', label: 'Risques', panel: <p>Bloc risques</p> },
];

interface Boxes {
  bar: number;
  column: number;
  panels: number;
}

function stubMatchMedia(desktop: boolean): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: desktop,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}

function renderAt({ bar, column, panels }: Boxes) {
  render(
    <SheetLayout
      header={<h1>Fiche</h1>}
      summary={
        <p>
          <a href="#risques">Voir les risques</a>{' '}
          <a href="#ailleurs">Ailleurs</a>
        </p>
      }
      map={<figure aria-label="Petite carte" />}
      tabs={TABS}
    />,
  );
  const tabBar = screen.getByRole('tablist').parentElement;
  const panelList = screen.getByRole('tabpanel').parentElement;
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function box(this: Element) {
      if (this === tabBar) return new DOMRect(0, bar - 40, 300, 40);
      if (this === tabBar?.parentElement) return new DOMRect(0, column, 0, 0);
      if (this === panelList) return new DOMRect(0, panels, 300, 900);
      return new DOMRect();
    },
  );
}

describe('SheetLayout', () => {
  let scrollBy: MockInstance<Window['scrollBy']>;

  beforeEach(() => {
    scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(() => undefined);
    vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(
      () => undefined,
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
  });

  it('brings the new panel just under the tabs stuck at the top of a phone', () => {
    stubMatchMedia(false);
    renderAt({ bar: 40, column: 0, panels: -600 });

    fireEvent.click(screen.getByRole('tab', { name: 'Risques' }));

    expect(scrollBy).toHaveBeenCalledWith({ top: -648 });
  });

  it('brings the new panel to the top of the column stuck on desktop', () => {
    stubMatchMedia(true);
    renderAt({ bar: 500, column: 16, panels: -800 });

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Énergie' }), {
      key: 'ArrowDown',
    });

    expect(scrollBy).toHaveBeenCalledWith({ top: -816 });
  });

  it.each([
    ['a phone', false, { bar: 400, column: 0, panels: 424 }],
    ['desktop', true, { bar: 700, column: 380, panels: 380 }],
  ])(
    'leaves the page still on %s when the tabs are not stuck',
    (_, desktop, boxes) => {
      stubMatchMedia(desktop);
      renderAt(boxes);

      fireEvent.click(screen.getByRole('tab', { name: 'Risques' }));

      expect(screen.getByRole('tabpanel').textContent).toBe('Bloc risques');
      expect(scrollBy).not.toHaveBeenCalled();
    },
  );

  it('leaves the page still when the open tab is chosen again', () => {
    stubMatchMedia(false);
    renderAt({ bar: 40, column: 0, panels: -600 });

    fireEvent.click(screen.getByRole('tab', { name: 'Énergie' }));

    expect(window.location.hash).toBe('#energie');
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it('leaves a link opened in a new tab, or to another anchor, to the browser', () => {
    stubMatchMedia(true);
    renderAt({ bar: 500, column: 16, panels: 16 });

    const modified = fireEvent.click(
      screen.getByRole('link', { name: 'Voir les risques' }),
      { ctrlKey: true },
    );
    const elsewhere = fireEvent.click(
      screen.getByRole('link', { name: 'Ailleurs' }),
    );

    expect(modified).toBe(true);
    expect(elsewhere).toBe(true);
    expect(screen.getByRole('tabpanel').textContent).toBe('Bloc énergie');
  });

  it('marks the tabs vertical on desktop', () => {
    stubMatchMedia(true);
    renderAt({ bar: 0, column: 0, panels: 0 });

    expect(screen.getByRole('tablist').getAttribute('aria-orientation')).toBe(
      'vertical',
    );
  });
});
