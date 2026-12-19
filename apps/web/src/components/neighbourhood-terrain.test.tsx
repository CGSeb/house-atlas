import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { terrainLayout } from '@/lib/terrain-layout';
import { NeighbourhoodTerrain } from './neighbourhood-terrain';

const HOLLOW =
  'M 0 -1000 L 1000 -1000 1000 0 0 0 Z M 300 -700 L 700 -700 700 -300 300 -300 Z';

describe('NeighbourhoodTerrain', () => {
  afterEach(cleanup);

  it('hides the drawing from screen readers', () => {
    const { container } = render(<NeighbourhoodTerrain path={HOLLOW} />);

    const drawing = container.querySelector('[data-drawing=terrain]');
    expect(drawing?.getAttribute('aria-hidden')).toBe('true');
    expect(container.textContent).toBe('');
  });

  it('draws the ground with its grass and soil thickness', () => {
    const { container } = render(<NeighbourhoodTerrain path={HOLLOW} />);

    for (const part of ['ground', 'grass', 'soil']) {
      expect(container.querySelectorAll(`[data-part=${part}]`)).toHaveLength(1);
    }
  });

  it.each([HOLLOW, null])(
    'stands the laid out houses and one building, %s',
    (path) => {
      const { container } = render(<NeighbourhoodTerrain path={path} />);

      expect(container.querySelectorAll('[data-part=house]')).toHaveLength(
        terrainLayout(path).houses.length,
      );
      expect(container.querySelectorAll('[data-part=building]')).toHaveLength(
        1,
      );
    },
  );
});
