import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import {
  type MockInstance,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { Section } from './section';
import { SheetLayout } from './sheet-layout';

const TABS = [
  { id: 'energie', label: 'Énergie', panel: <p>Bloc énergie</p> },
  { id: 'risques', label: 'Risques', panel: <p>Bloc risques</p> },
];

const LINK_TABS = [
  {
    id: 'energie',
    label: 'Énergie',
    panel: (
      <p>
        <a href="#risques">Voir les risques</a> <a href="#ailleurs">Ailleurs</a>
      </p>
    ),
  },
];

const COLUMN = 'mx-auto w-full max-w-[1200px] px-4 min-[720px]:px-6';
const FRAME = 'mx-auto w-full max-w-[1232px] px-4';

interface Boxes {
  bar: number;
  panels: number;
}

function renderLayout(tabs: Parameters<typeof SheetLayout>[0]['tabs'] = TABS) {
  render(<SheetLayout header={<h1>Fiche</h1>} tabs={tabs} />);
}

function renderAt(
  { bar, panels }: Boxes,
  tabs?: Parameters<typeof SheetLayout>[0]['tabs'],
) {
  renderLayout(tabs);
  const tabBar = screen.getByRole('tablist').parentElement;
  const panelList = screen.getByRole('tabpanel').parentElement;
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function box(this: Element) {
      if (this === tabBar) return new DOMRect(0, bar - 56, 300, 56);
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
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
  });

  it('brings the top of the new panel against the stuck tab row', () => {
    renderAt({ bar: 56, panels: -600 });

    fireEvent.click(screen.getByRole('tab', { name: 'Risques' }));

    expect(scrollBy).toHaveBeenCalledWith({ top: -656 });
  });

  it('brings the new panel against the row on a keyboard move too', () => {
    renderAt({ bar: 56, panels: -800 });

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Énergie' }), {
      key: 'ArrowRight',
    });

    expect(scrollBy).toHaveBeenCalledWith({ top: -856 });
  });

  it('leaves the page still when the tab row is not stuck', () => {
    renderAt({ bar: 400, panels: 400 });

    fireEvent.click(screen.getByRole('tab', { name: 'Risques' }));

    expect(screen.getByRole('tabpanel').textContent).toBe('Bloc risques');
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it('leaves the page still when the open tab is chosen again', () => {
    renderAt({ bar: 56, panels: -600 });

    fireEvent.click(screen.getByRole('tab', { name: 'Énergie' }));

    expect(window.location.hash).toBe('#energie');
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it('leaves a link opened in a new tab, or to another anchor, to the browser', () => {
    renderAt({ bar: 500, panels: 500 }, LINK_TABS);

    const modified = fireEvent.click(
      screen.getByRole('link', { name: 'Voir les risques' }),
      { ctrlKey: true },
    );
    const elsewhere = fireEvent.click(
      screen.getByRole('link', { name: 'Ailleurs' }),
    );

    expect(modified).toBe(true);
    expect(elsewhere).toBe(true);
    expect(window.location.hash).toBe('#ailleurs');
  });

  it('lays the tabs in one horizontal row, stuck at the top on a white band with a rule under it', () => {
    renderLayout();

    const list = screen.getByRole('tablist', { name: 'Rubriques de la fiche' });
    const band = list.parentElement;
    expect(list.getAttribute('aria-orientation')).toBe('horizontal');
    expect(list.className).toContain('flex');
    expect(list.className).toContain('overflow-x-auto');
    expect(list.className).not.toContain('flex-col');
    expect(list.className).toContain(COLUMN);
    expect(band?.className.split(' ')).toEqual(
      expect.arrayContaining([
        'sticky',
        'top-0',
        'border-b',
        'border-border',
        'bg-surface-raised',
      ]),
    );
    expect(band?.className).not.toMatch(/min-\[\d+px\]:static|max-w-|mx-/);
    expect(band?.parentElement).toBe(screen.getByRole('main'));
  });

  it('keeps the header in the 1 200 px column, scrolling with the page', () => {
    renderLayout();

    const header = screen.getByRole('heading', { level: 1, name: 'Fiche' });
    const column = header.parentElement;
    expect(column?.className).toContain(COLUMN);
    expect(column?.className).not.toContain('sticky');
    expect(screen.getByRole('main').className).not.toContain('max-w-');
  });

  it('gives the panel the whole width and aligns the current blocks on 1 200 px, with their top margin', () => {
    renderLayout();

    const panel = screen.getByRole('tabpanel');
    expect(panel.className).not.toContain('max-w-');
    expect(panel.parentElement?.className).not.toContain('max-w-');
    const column = within(panel).getByText('Bloc énergie').parentElement;
    expect(column?.className).toContain(COLUMN);
    expect(column?.className).toContain('pt-6');
  });

  it('lets an edge-to-edge block run from one edge of the window to the other', () => {
    renderLayout([
      {
        id: 'energie',
        label: 'Énergie',
        edgeToEdge: true,
        panel: (
          <Section
            title="Énergie"
            edgeToEdge
            source={{ name: 'BDNB', date: '18/12/2026', details: 'BDNB.' }}
          >
            <figure aria-label="Dessin" />
          </Section>
        ),
      },
    ]);

    const panel = screen.getByRole('tabpanel');
    const block = within(panel).getByRole('region', { name: 'Énergie' });
    expect(block.parentElement).toBe(panel);
    expect(block.className).not.toMatch(/\bborder\b|\bp-|rounded/);
    expect(
      within(block).getByRole('heading', { name: 'Énergie' }).className,
    ).toBe('sr-only');
    expect(
      within(block).getByRole('figure', { name: 'Dessin' }).parentElement,
    ).toBe(block);
    const source = within(block)
      .getByText(/Source : BDNB/)
      .closest('div');
    expect(source?.className).toBe(FRAME);
  });

  it('shows the lede of an edge-to-edge block, aligned on the 1 200 px column', () => {
    renderLayout([
      {
        id: 'energie',
        label: 'Énergie',
        edgeToEdge: true,
        panel: (
          <Section title="Énergie" lede="Le logement en coupe." edgeToEdge>
            <figure aria-label="Dessin" />
          </Section>
        ),
      },
    ]);

    const block = within(screen.getByRole('tabpanel')).getByRole('region', {
      name: 'Énergie',
    });
    const lede = within(block).getByText('Le logement en coupe.');
    expect(lede.className).toContain(FRAME);
    expect(lede.className).not.toContain('sr-only');
    expect(lede.parentElement).toBe(block);
  });
});
