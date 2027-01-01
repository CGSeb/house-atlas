import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DisasterBricks, brickCount } from './disaster-bricks';

const bricks = (container: HTMLElement) => [
  ...container.querySelectorAll('[data-part=brick]'),
];

describe('the disaster bricks', () => {
  afterEach(cleanup);

  it.each([
    [0, 0, '0'],
    [1, 1, '1'],
    [30, 30, '30'],
    [32, 30, '32'],
  ])('lays %i decrees as %i bricks and reads %s', (count, shown, read) => {
    const { container } = render(
      <DisasterBricks rows={[{ name: 'Sécheresse', count }]} />,
    );

    expect(bricks(container)).toHaveLength(shown);
    expect(screen.getByRole('definition').textContent).toBe(read);
    expect(screen.getByRole('term').textContent).toBe('Sécheresse');
  });

  it('hides the bricks from screen readers and keeps the number read', () => {
    const { container } = render(
      <DisasterBricks rows={[{ name: 'Tempête', count: 3 }]} />,
    );

    for (const brick of bricks(container)) {
      expect(brick.getAttribute('aria-hidden')).toBe('true');
    }
    expect(screen.getByText('3').closest('[aria-hidden]')).toBeNull();
  });

  it('writes one line per type with its free line end', () => {
    render(
      <DisasterBricks
        rows={[
          { name: 'Sécheresse', count: 13, end: 'le dernier en 2023' },
          { name: 'Inondations et coulées de boue', count: 9 },
          { name: 'Mouvement de terrain', count: 1, end: 'en 1999' },
          { name: 'Tempête', count: 1, end: '' },
        ]}
      />,
    );

    const terms = screen.getAllByRole('term').map((term) => term.textContent);
    expect(terms).toEqual([
      'Sécheresse',
      'Inondations et coulées de boue',
      'Mouvement de terrain',
      'Tempête',
    ]);
    const lines = screen
      .getAllByRole('definition')
      .map((line) => line.textContent);
    expect(lines).toEqual(['13, le dernier en 2023', '9', '1, en 1999', '1']);
  });

  it('wraps the bricks rather than overflowing', () => {
    render(<DisasterBricks rows={[{ name: 'Sécheresse', count: 30 }]} />);

    const line = screen.getByRole('definition');
    expect(line.className).toContain('flex-wrap');
    expect(line.className).toContain('min-w-0');
  });

  it.each([
    [Number.NaN, 0],
    [-2, 0],
    [2.6, 2],
    [Number.POSITIVE_INFINITY, 0],
  ])('lays no impossible brick count for %d', (count, shown) => {
    expect(brickCount(count)).toBe(shown);
  });

  it('draws nothing without a type', () => {
    const { container } = render(<DisasterBricks rows={[]} />);

    expect(container.querySelectorAll('dt, dd')).toHaveLength(0);
  });
});
