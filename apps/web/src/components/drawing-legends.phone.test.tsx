import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DRAWING,
  ITEMS,
  legend,
  legendButton,
  stubWindowWidth,
} from '../../test/drawing-legends-fixtures';
import { DrawingLegends } from './drawing-legends';

const resize = stubWindowWidth();

describe('DrawingLegends in a 390 px window', () => {
  beforeEach(() => {
    resize(false);
    vi.stubGlobal('innerWidth', 390);
  });

  it('lists the legends with their number and opens the chosen row', () => {
    render(<DrawingLegends drawing={DRAWING} items={ITEMS} />);
    const rows = screen.getAllByRole('listitem');
    expect(
      rows.map((row) => within(row).getByRole('button').textContent),
    ).toEqual([
      '1 Solaire thermique Favorable',
      '2 Géothermie sur sondes Défavorable',
      '3 Patrimoine Aucune protection',
    ]);
    expect(
      within(rows[0] ?? document.body).getByText(
        'Explication Solaire thermique',
      ),
    ).toBeDefined();
    expect(screen.queryByText('Explication Patrimoine')).toBeNull();
    expect(
      screen.queryByText(/^Explication/)?.closest('div.bg-foreground'),
    ).toBeNull();
  });

  it('chooses a row and announces it', () => {
    render(<DrawingLegends drawing={DRAWING} items={ITEMS} />);
    fireEvent.click(screen.getByRole('button', { name: /^3 Patrimoine/ }));
    expect(
      screen
        .getByRole('button', { name: /^3 Patrimoine/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(screen.getByText('Explication Patrimoine')).toBeDefined();
    expect(screen.queryByText('Explication Solaire thermique')).toBeNull();
    expect(screen.getByRole('status').textContent).toBe(
      'Patrimoine : Aucune protection',
    );
  });

  it('chooses the row of a touched pastille, which is not a tab stop', () => {
    render(<DrawingLegends drawing={DRAWING} items={ITEMS} />);
    const pastille = screen.getByText('2', { selector: 'button' });
    expect(pastille.tabIndex).toBe(-1);
    expect(pastille.closest('[aria-hidden="true"]')).not.toBeNull();
    fireEvent.click(pastille);
    expect(
      screen
        .getByRole('button', { name: /^2 Géothermie/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('shows the short group titles on the drawing and keeps the full ones for screen readers', () => {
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
          ...ITEMS,
        ]}
      />,
    );
    expect(
      screen.getByText('À l’adresse').closest('[aria-hidden="true"]'),
    ).not.toBeNull();
    expect(screen.getByRole('heading', { level: 3 }).textContent).toBe(
      'Ce qu’on sait à l’adresse',
    );
  });

  it('keeps the drawing in a 390 px frame, over its own backdrop', () => {
    const { container } = render(
      <DrawingLegends drawing={DRAWING} items={ITEMS} />,
    );
    expect(
      container.querySelector<HTMLElement>('[data-part="frame"]')?.style.width,
    ).toBe('390px');
    const backdrop = screen.getByText('Fond téléphone');
    expect(backdrop.closest('[data-part="frame"]')).toBeNull();
    expect(screen.queryByText('Fond grand écran')).toBeNull();
  });

  it('places a pastille whose point is outside the frame on its edge', () => {
    render(
      <DrawingLegends
        drawing={DRAWING}
        items={[
          {
            ...legend('loin', 'Loin', 'Dehors', 1.4),
            phonePoint: { x: 1.4, y: 900 },
          },
        ]}
      />,
    );
    const pastille = screen.getByText('1', { selector: 'button' });
    expect(pastille.style.top).toBe('286px');
  });
});

describe('DrawingLegends across the 960 px threshold', () => {
  it('keeps the choice when the window narrows and widens', () => {
    render(<DrawingLegends drawing={DRAWING} items={ITEMS} />);
    fireEvent.click(legendButton('Patrimoine'));
    resize(false);
    expect(
      screen
        .getByRole('button', { name: /^3 Patrimoine/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    resize(true);
    expect(legendButton('Patrimoine').getAttribute('aria-pressed')).toBe(
      'true',
    );
  });
});
