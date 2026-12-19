import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CommuneOutline } from './commune-outline';

const square = (x: number, y: number): string =>
  `M ${x} ${y} L ${x + 1000} ${y} ${x + 1000} ${y + 1000} ${x} ${y + 1000} Z`;

const outline = {
  viewBox: '0 -2000 3000 2000',
  zones: [
    { code: '310440101', name: 'Centre', path: square(0, -2000) },
    { code: '310440102', name: 'La Plaine', path: square(1000, -2000) },
    { code: '314110000', name: 'Pechbusque', path: square(2000, -2000) },
    { code: '310030101', name: 'Aucamville', path: square(0, -1000) },
    { code: '310030102', name: 'Nord', path: square(1000, -1000) },
  ],
};

const map = () =>
  screen.getByRole('img', { name: 'Contour de la commune Balma' });

describe('CommuneOutline', () => {
  afterEach(cleanup);

  it('frames the commune and highlights its outline, around its neighbourhoods', () => {
    render(<CommuneOutline outline={outline} code="31044" name="Balma" />);

    expect(map().getAttribute('viewBox')).toBe('-300 -2300 2600 1600');
    const commune = map().querySelector('[data-commune="31044"]');
    expect(commune?.getAttribute('d')).toBe(
      `${square(0, -2000)} ${square(1000, -2000)}`,
    );
    expect(commune?.getAttribute('class')).toContain('stroke-foreground');
    expect(commune?.getAttribute('mask')).toBe('url(#commune-outside-31044)');
    expect(
      [...map().querySelectorAll('[data-zone]')].map((zone) =>
        zone.getAttribute('data-zone'),
      ),
    ).toEqual(['310440101', '310440102']);
    expect(
      map().querySelector('path.fill-foreground\\/15')?.getAttribute('d'),
    ).toBe(commune?.getAttribute('d'));
  });

  it('draws each neighbouring commune of the territory as one discreet outline', () => {
    render(<CommuneOutline outline={outline} code="31044" name="Balma" />);

    const neighbours = [...map().querySelectorAll('[data-commune]')]
      .map((path) => path.getAttribute('data-commune'))
      .filter((code) => code !== '31044');
    expect(neighbours).toEqual(['31411', '31003']);
    expect(
      map().querySelector('[data-commune="31003"]')?.getAttribute('d'),
    ).toBe(`${square(0, -1000)} ${square(1000, -1000)}`);
    expect(
      map().querySelector('[data-commune="31003"]')?.getAttribute('class'),
    ).toContain('stroke-foreground/40');
  });

  it('draws only the commune when the territory holds no other', () => {
    render(
      <CommuneOutline
        outline={{ ...outline, zones: outline.zones.slice(0, 2) }}
        code="31044"
        name="Balma"
      />,
    );

    expect(map().querySelectorAll('[data-commune]')).toHaveLength(1);
  });

  it.each([
    ['a commune the territory does not hold', '31999'],
    ['an outline without coordinates', '31555'],
  ])('draws nothing for %s', (_, code) => {
    render(
      <CommuneOutline
        outline={{
          ...outline,
          zones: [{ code: '315550000', name: 'Vide', path: '' }],
        }}
        code={code}
        name="Vide"
      />,
    );

    expect(screen.queryByRole('img')).toBeNull();
  });
});
