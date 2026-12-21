import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VisibleNeighbourhoods } from './visible-neighbourhoods';

const many = Array.from({ length: 80 }, (_, index) => ({
  code: String(310440100 + index),
  name: `Quartier ${String(index + 1).padStart(2, '0')}`,
  commune: 'Toulouse',
}));

const button = (name: string): HTMLElement =>
  screen.getByRole('button', { name: new RegExp(`^${name}\\W`) });

const centreAncien = {
  code: '310440103',
  name: 'Centre Ancien',
  kind: 'housing' as const,
  communeCode: '31044',
  communeName: 'Balma',
  buildings: 953,
  energyLabels: {
    diagnoses: 512,
    counts: [
      { label: 'A' as const, count: 14 },
      { label: 'C' as const, count: 236 },
      { label: 'G' as const, count: 262 },
    ],
  },
  constructionPeriods: { diagnoses: 0, counts: [] },
  housing: { status: 'missing' as const },
  heatIsland: null,
  livingStandard: {
    median: 27270,
    middleHalf: { from: 20160, to: 36420 },
    communeMedian: 28580,
    franceMedian: 23080,
  },
};

type Price = { medianPricePerSqm: number; sales: number } | null;

const pricesOf = (house: Price, apartment: Price) => ({
  code: '310440103',
  period: { from: 2021, to: 2025 },
  propertyTypes: [
    { propertyType: 'house' as const, price: house, years: [] },
    { propertyType: 'apartment' as const, price: apartment, years: [] },
  ],
});

const balma = [
  { code: '310440103', name: 'Centre Ancien', commune: 'Balma' },
  { code: '314110000', name: 'Pechbusque', commune: 'Pechbusque' },
];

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
    expect(button('Quartier 80').textContent).toBe('Quartier 80, Toulouse');
    expect(screen.queryByText(/zoomez/)).toBeNull();
  });

  it('gives each neighbourhood its buildings, a bar of its labels and the median price of its houses', () => {
    render(
      <VisibleNeighbourhoods
        neighbourhoods={balma}
        selectedCode={null}
        onSelect={vi.fn<(code: string) => void>()}
        summaryOf={(code) =>
          code === '310440103'
            ? {
                status: 'ready',
                data: {
                  neighbourhood: centreAncien,
                  prices: pricesOf(
                    { medianPricePerSqm: 3960, sales: 65 },
                    { medianPricePerSqm: 3250, sales: 63 },
                  ),
                },
              }
            : {
                status: 'ready',
                data: {
                  neighbourhood: { ...centreAncien, buildings: 1 },
                  prices: pricesOf(null, {
                    medianPricePerSqm: 3250,
                    sales: 63,
                  }),
                },
              }
        }
      />,
    );
    expect(button('Centre Ancien').textContent?.replace(/\s/g, ' ')).toBe(
      'Centre Ancien, Balma · 953 bâtiments, Maison, 3 960 € le m²',
    );
    expect(button('Pechbusque').textContent).toBe(
      'Pechbusque, Pechbusque · 1 bâtiment',
    );
    const segments = [
      ...(button('Centre Ancien').querySelector('[aria-hidden="true"]')
        ?.children ?? []),
    ].map((segment) =>
      segment instanceof HTMLElement ? segment.style.width : '',
    );
    expect(segments).toEqual([
      `${(14 / 512) * 100}%`,
      `${(236 / 512) * 100}%`,
      `${(262 / 512) * 100}%`,
    ]);
  });

  it('keeps only the name and the commune while the figures load or when the API fails', () => {
    render(
      <VisibleNeighbourhoods
        neighbourhoods={balma}
        selectedCode={null}
        onSelect={vi.fn<(code: string) => void>()}
        summaryOf={(code) =>
          code === '310440103' ? { status: 'loading' } : { status: 'error' }
        }
      />,
    );
    expect(button('Centre Ancien').textContent).toBe('Centre Ancien, Balma');
    expect(button('Pechbusque').textContent).toBe('Pechbusque, Pechbusque');
    expect(screen.queryByText(/indisponible/)).toBeNull();
  });

  it('says to zoom on the pilot territory when no neighbourhood is in view', () => {
    render(
      <VisibleNeighbourhoods
        neighbourhoods={[]}
        selectedCode={null}
        onSelect={vi.fn<(code: string) => void>()}
      />,
    );
    expect(screen.queryByRole('button')).toBeNull();
    expect(
      screen.getByText(
        'Aucun quartier à l’écran : zoomez sur le territoire pilote pour voir ses quartiers.',
      ),
    ).toBeDefined();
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
    expect(button('Quartier 05').className).toContain(
      'aria-[current=true]:bg-surface-sunken aria-[current=true]:text-accent',
    );
    expect(tabStops()).toEqual([button('Quartier 05')]);

    fireEvent.click(button('Quartier 05'));
    expect(onSelect).toHaveBeenCalledWith('310440104');
  });
});
