import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { stubWindowWidth } from '../../test/drawing-legends-fixtures';
import { ReadingPanel } from './reading-panel';
import {
  NoAlertsWide,
  OneAlertWide,
  FourAlertsPhone,
} from './reading-panel.stories';
import { markersFit } from '@/lib/reading-markers';

const setWide = stubWindowWidth();

describe('ReadingPanel', () => {
  it('hides the entire alert list when empty', () => {
    render(<ReadingPanel {...NoAlertsWide.args} />);
    expect(
      screen.queryByRole('heading', { name: 'À savoir d’abord' }),
    ).toBeNull();
    expect(screen.queryByRole('list')).toBeNull();
  });
  it('links each alert with its title and explanation before the drawing', () => {
    const { rerender } = render(<ReadingPanel {...OneAlertWide.args} />);
    expect(
      screen.getByRole('heading', { name: 'À savoir d’abord' }),
    ).toBeTruthy();
    const link = screen.getByRole('link', {
      name: 'Sol argileux Le sol peut bouger.',
    });
    expect(link.getAttribute('href')).toBe('#risques');
    expect(link.querySelectorAll('svg')).toHaveLength(2);
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    rerender(<ReadingPanel {...FourAlertsPhone.args} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
  });
  it('keeps named buttons, selection and announcements across widths and data updates', () => {
    const { rerender } = render(<ReadingPanel {...NoAlertsWide.args} />);
    const status = screen.getByRole('status');
    expect(status.textContent).toBe('');
    expect(
      screen.getByRole('button', { name: 'Dedans', pressed: true }),
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Une grande pièce' }),
    ).toBeTruthy();
    expect(screen.getByText('Elle donne sur le jardin.')).toBeTruthy();
    expect(screen.getByText('Source : exemple')).toBeTruthy();
    expect(
      screen
        .getByRole('link', { name: 'Ouvrir l’onglet Énergie' })
        .getAttribute('href'),
    ).toBe('#energie');
    setWide(false);
    expect(screen.queryByRole('list')).toBeNull();
    const roof = screen.getByRole('button', {
      name: 'Le toit',
      pressed: false,
    });
    expect(roof.tabIndex).toBe(0);
    fireEvent.click(roof);
    expect(status.textContent).toBe('Le toit : Deux pentes');
    expect(screen.getByRole('heading', { name: 'Deux pentes' })).toBeTruthy();
    expect(screen.queryByText('Elle donne sur le jardin.')).toBeNull();
    expect(screen.queryByText(/Source/)).toBeNull();
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('Exemple de quartier.')).toBeTruthy();
    fireEvent.click(roof);
    setWide(true);
    rerender(
      <ReadingPanel
        {...NoAlertsWide.args}
        markers={NoAlertsWide.args.markers.map((marker) => ({
          ...marker,
          value: 'Nouvelle valeur',
        }))}
      />,
    );
    expect(
      screen.getByRole('button', { name: 'Le toit', pressed: true }),
    ).toBeTruthy();
    expect(status.textContent).toBe('Le toit : Deux pentes');
    expect(
      screen.getByRole('heading', { name: 'Nouvelle valeur' }),
    ).toBeTruthy();
  });
  it('reserves the drawing height for each width', () => {
    const { container } = render(<ReadingPanel {...NoAlertsWide.args} />);
    const root = container.querySelector<HTMLElement>('[class~="grid-cols-1"]');
    expect(root?.style.getPropertyValue('--frame-h-phone')).toBe('320px');
    expect(root?.style.getPropertyValue('--frame-h-wide')).toBe('660px');
    const frame = root?.querySelector(
      '[class~="min-h-[var(--frame-h-phone)]"]',
    );
    expect(frame?.classList.contains('min-h-[var(--frame-h-phone)]')).toBe(
      true,
    );
    expect(
      frame?.classList.contains('min-[960px]:min-h-[var(--frame-h-wide)]'),
    ).toBe(true);
  });
  it('draws both art variants and hides the other one by width', () => {
    const { container } = render(<ReadingPanel {...NoAlertsWide.args} />);
    const frame = container.querySelector<HTMLElement>(
      '[class~="min-h-[var(--frame-h-phone)]"]',
    );
    const variants = frame?.querySelector('[aria-hidden]')?.children;
    expect(variants).toHaveLength(2);
    expect(variants?.[0]?.classList.contains('min-[960px]:hidden')).toBe(true);
    expect(variants?.[1]?.classList.contains('hidden')).toBe(true);
    expect(variants?.[1]?.classList.contains('min-[960px]:block')).toBe(true);
  });
  it.each([360, 390, 960, 1280])(
    'keeps all named buttons apart at %i px',
    (width) => {
      const { markers, drawing } = FourAlertsPhone.args;
      setWide(width >= 960);
      const { container } = render(<ReadingPanel {...FourAlertsPhone.args} />);
      expect(
        container.firstElementChild?.classList.contains(
          'min-[960px]:grid-cols-[2fr_1fr]',
        ),
      ).toBe(true);
      const buttons = screen.getAllByRole('button');
      expect(buttons.map((button) => button.textContent)).toEqual(
        markers.map((marker) => marker.name),
      );
      for (const button of buttons)
        expect(
          Number.parseFloat(button.style.minHeight),
        ).toBeGreaterThanOrEqual(44);
      const roof = screen.getByRole('button', { name: 'Le toit' });
      expect(roof.style.getPropertyValue('--marker-top')).toBe('42px');
      expect(roof.style.getPropertyValue('--marker-top-wide')).toBe('110px');
      expect(
        roof.classList.contains('min-[960px]:top-[var(--marker-top-wide)]'),
      ).toBe(true);
      expect(markersFit(markers, width, drawing)).toBe(true);
      expect(markersFit([...markers, ...markers], width, drawing)).toBe(false);
    },
  );
});
