import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { composeStories } from '@storybook/react';
import { describe, expect, it, vi } from 'vitest';
import { type LegendItem, legendsFit } from '@/lib/drawing-legends';
import {
  DRAWING,
  ITEMS,
  legend,
  legendButton,
  stubWindowWidth,
} from '../../test/drawing-legends-fixtures';
import * as drawingStories from './drawing-legends.stories';
import { DrawingLegends } from './drawing-legends';

stubWindowWidth();

function band() {
  const explanation = screen.getByText(/^Explication/);
  return explanation.closest('div.bg-foreground');
}

describe('DrawingLegends on a wide screen', () => {
  it('chooses the first legend at opening and shows it in the band', () => {
    render(<DrawingLegends drawing={DRAWING} items={ITEMS} />);
    expect(legendButton('Solaire thermique').getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(legendButton('Géothermie').getAttribute('aria-pressed')).toBe(
      'false',
    );
    const bandText = band()?.textContent ?? '';
    expect(bandText).toContain('Solaire thermique');
    expect(bandText).toContain('Favorable');
    expect(bandText).toContain('Explication Solaire thermique');
  });

  it('chooses the opening legend it is given, or the first when it is unknown', () => {
    render(
      <DrawingLegends drawing={DRAWING} items={ITEMS} openingId="patrimoine" />,
    );
    expect(legendButton('Patrimoine').getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(band()?.textContent).toContain('Aucune protection');
    cleanup();
    render(
      <DrawingLegends drawing={DRAWING} items={ITEMS} openingId="absente" />,
    );
    expect(legendButton('Solaire thermique').getAttribute('aria-pressed')).toBe(
      'true',
    );
  });

  it('chooses a legend with the mouse, shows its long name in the band and announces it', () => {
    render(<DrawingLegends drawing={DRAWING} items={ITEMS} />);
    expect(screen.getByRole('status').textContent).toBe('');
    fireEvent.click(legendButton('Géothermie'));
    expect(legendButton('Géothermie').getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(legendButton('Solaire thermique').getAttribute('aria-pressed')).toBe(
      'false',
    );
    expect(band()?.textContent).toContain('Géothermie sur sondes');
    expect(band()?.textContent).toContain('Défavorable');
    expect(screen.getByRole('status').textContent).toBe(
      'Géothermie sur sondes : Défavorable',
    );
  });

  it('lets the keyboard reach every legend in reading order and choose one', () => {
    render(<DrawingLegends drawing={DRAWING} items={ITEMS} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons.map((button) => button.textContent)).toEqual([
      'Solaire thermique Favorable',
      'Géothermie Défavorable',
      'Patrimoine Aucune protection',
    ]);
    expect(
      buttons.every(
        (button) =>
          button.tagName === 'BUTTON' &&
          button.getAttribute('type') === 'button' &&
          button.tabIndex === 0,
      ),
    ).toBe(true);
    const patrimoine = legendButton('Patrimoine');
    patrimoine.focus();
    fireEvent.click(document.activeElement ?? document.body);
    expect(document.activeElement).toBe(patrimoine);
    expect(patrimoine.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('status').textContent).toBe(
      'Patrimoine : Aucune protection',
    );
  });

  it('changes nothing when the chosen legend is pressed again', () => {
    render(<DrawingLegends drawing={DRAWING} items={ITEMS} />);
    fireEvent.click(legendButton('Solaire thermique'));
    expect(legendButton('Solaire thermique').getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(screen.getByRole('status').textContent).toBe('');
  });

  it('draws a line and a point only for the legends that have a point', () => {
    const { point: _point, ...sky } = legend('ciel', 'Ciel', 'Clair', 0.6);
    const items: LegendItem[] = [legend('solaire', 'Solaire', 'Oui', 0.2), sky];
    const { container } = render(
      <DrawingLegends drawing={DRAWING} items={items} />,
    );
    expect(
      [...container.querySelectorAll('[data-legend-line]')].map((line) =>
        line.getAttribute('data-legend-line'),
      ),
    ).toEqual(['solaire']);
    expect(legendButton('Ciel')).toBeDefined();
  });

  it('keeps the choice when the data arrives, without announcing it', () => {
    const { rerender } = render(
      <DrawingLegends drawing={DRAWING} items={ITEMS} />,
    );
    rerender(
      <DrawingLegends
        drawing={DRAWING}
        items={ITEMS.map((item) => ({ ...item, value: 'Chargé' }))}
      />,
    );
    expect(screen.getByRole('status').textContent).toBe('');
    fireEvent.click(legendButton('Patrimoine'));
    rerender(
      <DrawingLegends
        drawing={DRAWING}
        items={[
          legend('patrimoine', 'Patrimoine', 'Monument', 0.8),
          ...ITEMS.slice(0, 2),
        ]}
      />,
    );
    expect(
      legendButton('Patrimoine Monument').getAttribute('aria-pressed'),
    ).toBe('true');
    expect(screen.getByRole('status').textContent).toBe('Patrimoine : Chargé');
  });

  it('keeps the opening legend when new data puts another one first', () => {
    const { rerender } = render(
      <DrawingLegends drawing={DRAWING} items={ITEMS} />,
    );
    rerender(
      <DrawingLegends
        drawing={DRAWING}
        items={[legend('nouvelle', 'Nouvelle', 'Oui', 0.6), ...ITEMS]}
      />,
    );
    expect(legendButton('Solaire thermique').getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(screen.getByRole('status').textContent).toBe('');
  });

  it('keeps the legend pressed after the chosen one disappears, even when that one returns', () => {
    const { rerender } = render(
      <DrawingLegends drawing={DRAWING} items={ITEMS} />,
    );
    fireEvent.click(legendButton('Patrimoine'));
    rerender(<DrawingLegends drawing={DRAWING} items={ITEMS.slice(0, 2)} />);
    fireEvent.click(legendButton('Solaire thermique'));
    rerender(<DrawingLegends drawing={DRAWING} items={ITEMS} />);
    expect(legendButton('Solaire thermique').getAttribute('aria-pressed')).toBe(
      'true',
    );
  });

  it('falls back to the opening legend when the chosen one disappears', () => {
    const { rerender } = render(
      <DrawingLegends drawing={DRAWING} items={ITEMS} openingId="sondes" />,
    );
    fireEvent.click(legendButton('Patrimoine'));
    rerender(
      <DrawingLegends
        drawing={DRAWING}
        items={ITEMS.slice(0, 2)}
        openingId="sondes"
      />,
    );
    expect(legendButton('Géothermie').getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(band()?.textContent).toContain('Géothermie sur sondes');
  });

  it('puts group titles as real text before their legends', () => {
    render(
      <DrawingLegends
        drawing={DRAWING}
        items={[
          {
            title: 'Ce qu’on sait à l’adresse',
            shortTitle: 'À l’adresse',
            place: { x: 0, y: 0 },
            phonePlace: { x: 0, y: 0 },
          },
          ...ITEMS.slice(0, 1),
          {
            title: 'Ce qu’on sait pour la commune',
            shortTitle: 'Dans la commune',
            place: { x: 0.5, y: 0 },
            phonePlace: { x: 0.5, y: 0 },
          },
          ...ITEMS.slice(1),
        ]}
      />,
    );
    const headings = screen.getAllByRole('heading', { level: 3 });
    expect(headings.map((heading) => heading.textContent)).toEqual([
      'Ce qu’on sait à l’adresse',
      'Ce qu’on sait pour la commune',
    ]);
    expect(
      headings[0]?.compareDocumentPosition(legendButton('Solaire thermique')),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(screen.queryByText('À l’adresse')).toBeNull();
  });

  it('draws two groups that share a title', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const group = {
      title: 'Risques',
      place: { x: 0, y: 0 },
      phonePlace: { x: 0, y: 0 },
    };
    render(
      <DrawingLegends
        drawing={DRAWING}
        items={[group, ...ITEMS.slice(0, 1), group, ...ITEMS.slice(1)]}
      />,
    );
    expect(
      screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent),
    ).toEqual(['Risques', 'Risques']);
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  it('keeps the drawing and its legends in the same 1 200 px frame, over a backdrop that stretches', () => {
    const { container } = render(
      <DrawingLegends drawing={DRAWING} items={ITEMS} />,
    );
    const widths = ['frame', 'legends'].map(
      (part) =>
        container.querySelector<HTMLElement>(`[data-part="${part}"]`)?.style
          .width,
    );
    expect(widths).toEqual(['1200px', '1200px']);
    const backdrop = screen.getByText('Fond grand écran');
    expect(backdrop.closest('[data-part="frame"]')).toBeNull();
    expect(screen.queryByText('Fond téléphone')).toBeNull();
  });

  it('draws the drawing alone, without band, when it has no legend', () => {
    render(<DrawingLegends drawing={DRAWING} items={[]} />);
    expect(screen.queryAllByRole('button')).toEqual([]);
    expect(screen.getByRole('status').textContent).toBe('');
  });
});

describe('DrawingLegends stories', () => {
  const stories = Object.entries(composeStories(drawingStories));

  it.each(
    stories.flatMap(([name, story]) =>
      [960, 1280, 1600].map(
        (width): [string, number, readonly LegendItem[]] => [
          name,
          width,
          story.args.items ?? [],
        ],
      ),
    ),
  )(
    '%s keeps its legends apart and inside the window at %i px',
    (_, width, items) => {
      expect(items.length).toBeGreaterThan(0);
      expect(legendsFit(items, width)).toBe(true);
    },
  );
});
