import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { RISKS_FRAMES, type RiskShape } from '@/lib/risks-layout';
import { RisksDrawing, risksDrawingPoints } from './risks-drawing';

const FRAMES = ['wide', 'phone'] as const;

const MIXES: readonly (readonly RiskShape[])[] = [
  [],
  ['sign'],
  ['water', 'dam'],
  ['dam', 'sign', 'water'],
  ['sign', 'water', 'sign', 'dam'],
];

const CASES = MIXES.map((risks) => ({ risks }));

const parts = (container: HTMLElement, name: string) => [
  ...container.querySelectorAll(`[data-part=${name}]`),
];

const translateX = (element: Element): number =>
  Number(
    /translate\(([-\d.]+) /.exec(element.getAttribute('transform') ?? '')?.[1],
  );

function draw(
  risks: readonly RiskShape[],
  options: {
    frame?: 'wide' | 'phone';
    home?: 'house' | 'building';
    cracks?: boolean;
  } = {},
) {
  return render(
    <RisksDrawing
      frame={options.frame ?? 'wide'}
      home={options.home ?? 'house'}
      cracks={options.cracks ?? true}
      risks={risks}
    />,
  );
}

describe('the risks drawing', () => {
  afterEach(cleanup);

  it('hides the whole drawing from screen readers', () => {
    const { container } = draw(['water', 'dam']);

    const drawing = container.querySelector('[data-drawing=scenery]');
    expect(drawing?.getAttribute('aria-hidden')).toBe('true');
    expect(container.textContent).toBe('');
  });

  it.each(FRAMES)(
    'cuts the %s frame in two with a dashed vertical line',
    (frame) => {
      const { container } = draw([], { frame });

      const [divider] = parts(container, 'divider');
      const middle = String(RISKS_FRAMES[frame].width / 2);
      expect(divider?.getAttribute('x1')).toBe(middle);
      expect(divider?.getAttribute('x2')).toBe(middle);
      expect(divider?.getAttribute('y1')).toBe('0');
      expect(divider?.getAttribute('y2')).toBe(
        String(RISKS_FRAMES[frame].height),
      );
      expect(divider?.getAttribute('stroke-dasharray')).not.toBeNull();
    },
  );

  it.each(['house', 'building'] as const)(
    'stands a closed %s on the left',
    (home) => {
      const { container } = draw([], { home });

      const drawn = container.querySelector(`[data-drawing=closed-${home}]`);
      expect(drawn).not.toBeNull();
      expect(translateX(drawn ?? container)).toBe(RISKS_FRAMES.wide.width / 4);
    },
  );

  it.each(FRAMES)('cracks the clay on the left half only, %s', (frame) => {
    const { container } = draw([], { frame });

    const cracks =
      parts(container, 'cracks')[0]?.querySelectorAll('path') ?? [];
    expect(cracks.length).toBeGreaterThan(0);
    for (const crack of cracks) {
      const x = Number(/^M ([-\d.]+)/.exec(crack.getAttribute('d') ?? '')?.[1]);
      expect(x).toBeLessThan(RISKS_FRAMES[frame].width / 2);
    }
  });

  it('leaves the clay whole without cracks', () => {
    const { container } = draw([], { cracks: false });

    expect(parts(container, 'cracks')).toHaveLength(0);
    expect(parts(container, 'soil')).toHaveLength(3);
  });

  it.each(CASES)(
    'places each risk from left to right in the given order, $risks',
    ({ risks }) => {
      for (const frame of FRAMES) {
        const { container } = draw(risks, { frame });

        const drawn = parts(container, 'risk');
        expect(drawn.map((risk) => risk.getAttribute('data-risk'))).toEqual(
          risks,
        );
        const xs = drawn.map(translateX);
        expect(xs).toEqual([...xs].sort((a, b) => a - b));
        for (const x of xs) {
          expect(x).toBeGreaterThan(RISKS_FRAMES[frame].width / 2);
          expect(x).toBeLessThan(RISKS_FRAMES[frame].width);
        }
        cleanup();
      }
    },
  );

  it('gives each risk the same place whatever the mix', () => {
    const { container: first } = draw(['water', 'dam']);
    const firstXs = parts(first, 'risk').map(translateX);
    cleanup();
    const { container: second } = draw(['sign', 'sign']);

    expect(parts(second, 'risk').map(translateX)).toEqual(firstXs);
  });

  it('draws four risks at most', () => {
    const { container } = draw(['water', 'dam', 'sign', 'water', 'dam']);

    expect(
      parts(container, 'risk').map((risk) => risk.getAttribute('data-risk')),
    ).toEqual(['water', 'dam', 'sign', 'water']);
    expect(
      risksDrawingPoints({
        frame: 'wide',
        risks: ['water', 'dam', 'sign', 'water', 'dam'],
      }).risks,
    ).toHaveLength(4);
  });

  it.each(CASES)(
    'always draws the radon bubbles and the seismic trace, $risks',
    ({ risks }) => {
      const { container } = draw(risks);

      expect(
        parts(container, 'radon')[0]?.querySelectorAll('circle').length,
      ).toBeGreaterThan(1);
      expect(parts(container, 'seismic')).toHaveLength(1);
    },
  );
});

describe('the risks drawing points', () => {
  it.each(CASES)(
    'gives clay, each risk, radon and seismic, $risks',
    ({ risks }) => {
      for (const frame of FRAMES) {
        const { height, ground } = RISKS_FRAMES[frame];
        const points = risksDrawingPoints({ frame, risks });

        expect(points.risks).toHaveLength(risks.length);
        expect(points.clay.x).toBeLessThan(0.5);
        expect(points.clay.y).toBeGreaterThan(ground);
        for (const point of [...points.risks, points.radon, points.seismic]) {
          expect(point.x).toBeGreaterThan(0.5);
          expect(point.x).toBeLessThan(1);
          expect(point.y).toBeGreaterThan(0);
          expect(point.y).toBeLessThan(height);
        }
        expect(points.radon.y).toBeGreaterThan(ground);
        expect(points.seismic.y).toBeGreaterThan(points.radon.y);
        const xs = points.risks.map((point) => point.x);
        expect(xs).toEqual([...xs].sort((a, b) => a - b));
      }
    },
  );

  it('gives the grass only when no risk is listed', () => {
    expect(risksDrawingPoints({ frame: 'wide', risks: [] }).grass).toEqual({
      x: 0.75,
      y: RISKS_FRAMES.wide.ground + 7,
    });
    expect(
      risksDrawingPoints({ frame: 'phone', risks: ['dam'] }).grass,
    ).toBeNull();
  });

  it('points at the water, above ground at the dam and the sign', () => {
    const { ground } = RISKS_FRAMES.wide;
    const [water, dam, sign] = risksDrawingPoints({
      frame: 'wide',
      risks: ['water', 'dam', 'sign'],
    }).risks;

    expect(water?.y).toBeGreaterThan(ground);
    expect(dam?.y).toBeLessThan(ground);
    expect(sign?.y).toBeLessThan(ground);
  });
});
