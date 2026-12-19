import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { NeighbourhoodOutline } from './neighbourhood-outline';

const outline = {
  viewBox: '0 -2000 2000 2000',
  zones: [
    {
      code: '310440101',
      name: 'Centre',
      path: 'M 0 -2000 L 1000 -2000 1000 -1000 0 -1000 Z',
    },
    {
      code: '310440102',
      name: 'La Plaine',
      path: 'M 1000 -2000 L 2000 -2000 2000 -1000 1000 -1000 Z',
    },
    { code: '310440103', name: 'Vide', path: '' },
  ],
};

describe('NeighbourhoodOutline', () => {
  afterEach(cleanup);

  it('frames the outline of the neighbourhood, among the others', () => {
    render(
      <NeighbourhoodOutline
        outline={outline}
        code="310440102"
        name="La Plaine"
      />,
    );

    const map = screen.getByRole('img', {
      name: 'Contour du quartier La Plaine',
    });
    expect(map.getAttribute('viewBox')).toBe('850 -2150 1300 1300');
    expect(map.querySelectorAll('path')).toHaveLength(3);
    expect(
      [...map.querySelectorAll('path')].map((path) =>
        path.getAttribute('class'),
      ),
    ).toEqual([
      'fill-none stroke-foreground/40',
      'fill-none stroke-foreground/40',
      'fill-foreground/15 stroke-foreground',
    ]);
    expect(map.querySelector('[data-zone]')?.getAttribute('data-zone')).toBe(
      '310440102',
    );
  });

  it.each([
    ['a neighbourhood the territory does not hold', '310440199'],
    ['an outline without coordinates', '310440103'],
  ])('draws nothing for %s', (_, code) => {
    render(<NeighbourhoodOutline outline={outline} code={code} name="Vide" />);

    expect(screen.queryByRole('img')).toBeNull();
  });
});
