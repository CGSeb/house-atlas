import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { FRAME_WIDTH } from '@/lib/cross-section';
import { ClosedHouse } from './closed-house';
import { CrossSectionScenery, sceneryPoints } from './cross-section-scenery';
import { OpenHouse } from './open-house';
import { Signpost } from './signpost';
import { StopSign } from './stop-sign';

const DRAWING_FILES = [
  'cross-section-scenery.tsx',
  'open-house.tsx',
  'closed-house.tsx',
  'stop-sign.tsx',
  'signpost.tsx',
];

function renderCompleteScene() {
  return render(
    <CrossSectionScenery
      width={FRAME_WIDTH.wide}
      height={520}
      ground={340}
      layers={3}
      cracks
    >
      <Signpost x={150} y={348} outline="dashed" />
      <Signpost x={300} y={348} />
      <ClosedHouse x={-20} y={347} pale />
      <OpenHouse x={600} y={347} />
      <StopSign x={960} y={348} text="CIMTR" />
    </CrossSectionScenery>,
  );
}

const drawing = (container: HTMLElement): HTMLElement => {
  const element = container.querySelector<HTMLElement>(
    '[data-drawing=scenery]',
  );
  if (element === null) throw new Error('no scenery drawn');
  return element;
};

describe('the cross-section scenery', () => {
  afterEach(cleanup);

  it('hides the whole drawing from screen readers', () => {
    const { container } = renderCompleteScene();

    expect(drawing(container).getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByText('CIMTR').closest('[aria-hidden="true"]')).toBe(
      drawing(container),
    );
    expect(container.querySelector('[tabindex], a, button')).toBeNull();
    expect(container.querySelector('svg')?.getAttribute('focusable')).toBe(
      'false',
    );
  });

  it('draws nothing that moves', () => {
    const { container } = renderCompleteScene();

    expect(
      container.querySelector('animate, animateTransform, animateMotion, set'),
    ).toBeNull();
    expect(container.innerHTML).not.toMatch(/animate-|transition/);
  });

  it('writes no color by hand in a drawing', () => {
    const { container } = renderCompleteScene();

    const handWritten = /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i;
    expect(container.innerHTML).not.toMatch(handWritten);
    const offenders = DRAWING_FILES.filter((file) =>
      handWritten.test(readFileSync(join(import.meta.dirname, file), 'utf8')),
    );
    expect(offenders).toEqual([]);
  });

  it('keeps the frame at its own size, centred, lets pieces run past it, while the sky and the ground fill the width', () => {
    const { container } = renderCompleteScene();
    const svg = container.querySelector('svg');

    expect(svg?.getAttribute('width')).toBe('1200');
    expect(svg?.getAttribute('height')).toBe('520');
    expect(svg?.getAttribute('viewBox')).toBe('0 0 1200 520');
    expect(svg?.getAttribute('preserveAspectRatio')).toBeNull();
    expect(svg?.getAttribute('class')).toContain('left-1/2 max-w-none');
    expect(svg?.getAttribute('class')).toContain('-translate-x-1/2');
    expect(svg?.getAttribute('class')).toContain('overflow-visible');
    const scenery = drawing(container);
    expect(scenery.className).toContain('w-full overflow-hidden bg-sky');
    expect(scenery.style.height).toBe('520px');
    for (const band of container.querySelectorAll<HTMLElement>(
      '[data-part=grass], [data-part=soil]',
    )) {
      expect(band.className).toContain('inset-x-0');
    }
  });

  it.each([
    [1, ['bg-soil-top']],
    [2, ['bg-soil-top', 'bg-soil-middle']],
    [3, ['bg-soil-top', 'bg-soil-middle', 'bg-soil-deep']],
  ] as const)('draws %i soil layers under the grass', (layers, classes) => {
    const { container } = render(
      <CrossSectionScenery
        width={390}
        height={300}
        ground={180}
        layers={layers}
      />,
    );

    const soil = [
      ...container.querySelectorAll<HTMLElement>('[data-part=soil]'),
    ];
    expect(soil.map((band) => band.className.split(' ').at(-1))).toEqual(
      classes,
    );
    expect(soil[0]?.style.top).toBe('194px');
    const last = soil.at(-1);
    expect(
      Number.parseFloat(last?.style.top ?? '') +
        Number.parseFloat(last?.style.height ?? ''),
    ).toBe(300);
  });

  it('places the grass at the ground height it is given', () => {
    const { container } = render(
      <CrossSectionScenery width={1200} height={500} ground={260} />,
    );

    const grass = container.querySelector<HTMLElement>('[data-part=grass]');
    expect(grass?.style.top).toBe('260px');
    expect(grass?.className).toContain('bg-grass');
  });

  it('draws the cracks only when asked', () => {
    const plain = render(
      <CrossSectionScenery width={1200} height={500} ground={260} />,
    );
    expect(plain.container.querySelector('[data-part=cracks]')).toBeNull();
    cleanup();

    const cracked = render(
      <CrossSectionScenery width={1200} height={500} ground={260} cracks />,
    );
    expect(
      cracked.container.querySelectorAll('[data-part=cracks] path'),
    ).toHaveLength(6);
  });

  it('draws no crack when the ground leaves no soil', () => {
    const { container } = render(
      <CrossSectionScenery width={390} height={200} ground={200} cracks />,
    );

    expect(container.querySelector('[data-part=cracks]')).toBeNull();
    expect(sceneryPoints({ width: 390, height: 200, ground: 200 })).toEqual({
      soil: { x: 0.5, y: 200 },
    });
  });

  it.each([1, 2, 3] as const)(
    'gives a soil point inside the soil with %i layers',
    (layers) => {
      const { soil } = sceneryPoints({
        width: 1200,
        height: 520,
        ground: 340,
        layers,
      });

      expect(soil.x).toBe(0.5);
      expect(soil.y).toBeGreaterThan(354);
      expect(soil.y).toBeLessThan(520);
    },
  );
});
