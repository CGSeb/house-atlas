import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  laPlainePrices,
  pechbusquePrices,
} from '../../test/neighbourhood-fixtures';
import { PriceChart } from './price-chart';

const series = (type: string): Element => {
  const group = document.querySelector(`[data-series="${type}"]`);
  if (group === null) throw new Error(`no series ${type}`);
  return group;
};

const moves = (type: string): string[] =>
  (series(type).querySelector('path')?.getAttribute('d') ?? '').match(
    /[ML]/g,
  ) ?? [];

const zone = (year: number): HTMLElement =>
  screen.getByRole('button', { name: new RegExp(`^${year} :`) });

const tooltipLines = (): string[] =>
  within(screen.getByRole('tooltip'))
    .getAllByText(/./)
    .map((line) => line.textContent.replace(/\s/g, ' '));

describe('PriceChart', () => {
  afterEach(cleanup);

  it('cuts the line of the houses of La Plaine at 2023 and 2024, under 5 sales', () => {
    render(<PriceChart prices={laPlainePrices} />);

    expect(moves('house')).toEqual(['M', 'L', 'M']);
    expect(series('house').querySelectorAll('circle')).toHaveLength(3);
    expect(moves('apartment')).toEqual(['M', 'L', 'L', 'L', 'L']);
    expect(series('apartment').querySelectorAll('circle')).toHaveLength(5);
  });

  it('draws the apartments dashed in the text color, legend included, and the houses in the warning color', () => {
    render(<PriceChart prices={laPlainePrices} />);

    const apartmentLine = series('apartment').querySelector('path');
    expect(apartmentLine?.getAttribute('class')).toBe('stroke-foreground');
    expect(apartmentLine?.getAttribute('stroke-dasharray')).toBe('6 4');
    expect(series('house').querySelector('path')?.getAttribute('class')).toBe(
      'stroke-warning',
    );
    expect(
      document.querySelector('.border-foreground.border-dashed'),
    ).not.toBeNull();
  });

  it('gives each year a zone of the tab order, from the oldest', () => {
    render(<PriceChart prices={laPlainePrices} />);

    const zones = screen.getAllByRole('button');
    expect(
      zones.map((button) =>
        (button.getAttribute('aria-label') ?? '').replace(/\s/g, ' '),
      ),
    ).toEqual([
      '2021 : Maisons : 3 750 €/m², 10 ventes ; Appartements : 3 410 €/m², 55 ventes',
      '2022 : Maisons : 4 520 €/m², 9 ventes ; Appartements : 3 500 €/m², 52 ventes',
      '2023 : Maisons : moins de 5 ventes ; Appartements : 3 620 €/m², 44 ventes',
      '2024 : Maisons : moins de 5 ventes ; Appartements : 3 470 €/m², 33 ventes',
      '2025 : Maisons : 3 930 €/m², 10 ventes ; Appartements : 3 360 €/m², 44 ventes',
    ]);
    expect(zones.every((button) => button.tabIndex === 0)).toBe(true);
  });

  it('marks 2022 and gives its prices and sales when its zone gets the focus', () => {
    render(<PriceChart prices={laPlainePrices} />);

    expect(screen.queryByRole('tooltip')).toBeNull();
    fireEvent.focus(zone(2022));

    expect(tooltipLines()).toEqual([
      '2022',
      'Maisons : 4 520 €/m², 9 ventes',
      'Appartements : 3 500 €/m², 52 ventes',
    ]);
    expect(
      document.querySelector('[data-guide]')?.getAttribute('data-guide'),
    ).toBe('2022');
    expect(
      series('house').querySelector('circle[r="6"]')?.getAttribute('cx'),
    ).toBe(document.querySelector('[data-guide]')?.getAttribute('x1'));

    fireEvent.blur(zone(2022));
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(document.querySelector('[data-guide]')).toBeNull();
  });

  it('says that a year has under 5 sales, under the pointer or the finger', () => {
    render(<PriceChart prices={laPlainePrices} />);

    fireEvent.pointerEnter(zone(2023));
    expect(tooltipLines()).toContain('Maisons : moins de 5 ventes');
    fireEvent.pointerLeave(
      zone(2023).parentElement?.parentElement ?? zone(2023),
    );
    expect(screen.queryByRole('tooltip')).toBeNull();

    fireEvent.click(zone(2024));
    expect(tooltipLines()[0]).toBe('2024');
  });

  it('hides the year shown under the focus or the pointer on Escape', () => {
    render(<PriceChart prices={laPlainePrices} />);

    zone(2022).focus();
    fireEvent.focus(zone(2022));
    expect(tooltipLines()[0]).toBe('2022');
    fireEvent.keyDown(zone(2022), { key: 'Enter' });
    expect(screen.getByRole('tooltip')).toBeDefined();
    fireEvent.keyDown(zone(2022), { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(document.querySelector('[data-guide]')).toBeNull();
    expect(document.activeElement).toBe(zone(2022));

    fireEvent.pointerEnter(zone(2023));
    expect(tooltipLines()[0]).toBe('2023');
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('draws no line for a type without any year of 5 sales', () => {
    render(<PriceChart prices={pechbusquePrices} />);

    expect(moves('apartment')).toEqual([]);
    expect(moves('house')).toEqual(['M', 'M']);
    fireEvent.focus(zone(2022));
    expect(tooltipLines()).toContain('Appartements : moins de 5 ventes');
  });

  it('says when no year has 5 sales', () => {
    render(
      <PriceChart
        prices={{
          ...pechbusquePrices,
          propertyTypes: [{ propertyType: 'house', price: null, years: [] }],
        }}
      />,
    );

    expect(
      screen.getByText(
        'Données insuffisantes : aucune année ne compte 5 ventes.',
      ),
    ).toBeDefined();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('draws nothing without a period of sales', () => {
    render(<PriceChart prices={{ ...laPlainePrices, period: null }} />);

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('centres a single year', () => {
    render(
      <PriceChart
        prices={{
          code: '310440102',
          period: { from: 2025, to: 2025 },
          propertyTypes: [
            {
              propertyType: 'house',
              price: { medianPricePerSqm: 3930, sales: 10 },
              years: [
                { year: 2025, price: { medianPricePerSqm: 3930, sales: 10 } },
              ],
            },
          ],
        }}
      />,
    );

    expect(series('house').querySelector('circle')?.getAttribute('cx')).toBe(
      '340',
    );
  });
});
