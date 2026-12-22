import { cleanup } from '@testing-library/react';
import { FRAME_WIDTH } from '@/lib/cross-section';
import { boxesFit } from '@/lib/drawing-legends';
import {
  alsaceCollective,
  labelCounts,
} from '../../../../test/collective-fixtures';
import { florealDiagnosis } from '../../../../test/dwelling-fixtures';
import { showEnergy } from '../../../../test/energy-block-reading';
import { details } from '../../../../test/permit-reading';
import { stubWidth } from '../../../../test/risks-fixtures';
import { energyScene } from './energy-scene';
import { afterEach, expect, it } from 'vitest';

afterEach(cleanup);

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const clamp = (value: number, low: number, high: number): number =>
  Math.min(Math.max(value, low), high);

const meets = (a: Box, b: Box): boolean =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

const pastilleBoxes = (
  scene: Parameters<typeof energyScene>[0],
  width: number,
): Box[] => {
  const wide = width >= 960;
  const frameWidth = wide ? FRAME_WIDTH.wide : FRAME_WIDTH.phone;
  const frameHeight = wide ? 452 : 310;
  return energyScene(scene).items.map(({ point, phonePoint }) => {
    const pastille = wide ? point : phonePoint;
    if (pastille === undefined) throw new Error('pastille manquée');
    const cx = clamp(
      width / 2 + (pastille.x - 0.5) * frameWidth,
      14,
      width - 14,
    );
    const cy = clamp(pastille.y, 14, frameHeight - 14);
    return { left: cx - 14, right: cx + 14, top: cy - 14, bottom: cy + 14 };
  });
};

const transformOf = (transform: string): [number, number, number] => {
  const match = /translate\(([-\d.]+)[ ,]+([-\d.]+)\) scale\(([\d.]+)\)/.exec(
    transform,
  );
  if (match === null)
    throw new Error(`transformation inattendue: ${transform}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
};

const letterBoxes = (block: HTMLElement, width: number): Box[] => {
  const frameWidth = width >= 960 ? FRAME_WIDTH.wide : FRAME_WIDTH.phone;
  const shift = (width - frameWidth) / 2;
  return [...block.querySelectorAll('svg text')].map((text) => {
    let scale = 1;
    let offsetX = 0;
    let offsetY = 0;
    for (
      let node: Element | null = text.parentElement;
      node !== null && node.localName !== 'svg';
      node = node.parentElement
    ) {
      const transform = node.getAttribute('transform');
      if (transform === null) continue;
      const [tx, ty, s] = transformOf(transform);
      offsetX = tx + s * offsetX;
      offsetY = ty + s * offsetY;
      scale *= s;
    }
    const localX = Number(text.getAttribute('x') ?? 0);
    const localY = Number(text.getAttribute('y') ?? 0);
    const size = Number(text.getAttribute('font-size') ?? 0) * scale;
    const cx = shift + offsetX + scale * localX;
    const cy = offsetY + scale * localY;
    const centered = text.getAttribute('dominant-baseline') === 'central';
    return {
      left: cx - size * 0.35,
      right: cx + size * 0.35,
      top: centered ? cy - size / 2 : cy - size,
      bottom: centered ? cy + size / 2 : cy,
    };
  });
};

const apartments = (total: number, energy: ReturnType<typeof labelCounts>) => ({
  ...alsaceCollective,
  apartmentAreas: null,
  apartmentLabels: { total, energy, climate: labelCounts({}) },
});

const longLabels = {
  ...florealDiagnosis.details,
  heating: { energy: 'lpg' as const, system: 'mixed' as const },
  ventilation: 'naturalDuct' as const,
};

const cases = [
  {
    name: 'maison avec lettre sur le toit',
    scene: {
      details: florealDiagnosis.details,
      collective: null,
      buildingDetails: null,
      letter: 'D',
    },
    show: () => showEnergy(florealDiagnosis),
  },
  {
    name: 'immeuble de la capture',
    scene: {
      details: florealDiagnosis.details,
      collective: apartments(9, labelCounts({ C: 2, D: 3, E: 3, F: 1 })),
      buildingDetails: { ...details, dwellingCount: 9, levelCount: 3 },
      letter: null,
    },
    show: () =>
      showEnergy(null, {
        collective: apartments(9, labelCounts({ C: 2, D: 3, E: 3, F: 1 })),
        buildingDetails: { ...details, dwellingCount: 9, levelCount: 3 },
      }),
  },
  {
    name: 'petit immeuble entièrement diagnostiqué',
    scene: {
      details: florealDiagnosis.details,
      collective: apartments(3, labelCounts({ C: 1, D: 1, E: 1 })),
      buildingDetails: { ...details, dwellingCount: 3, levelCount: 1 },
      letter: null,
    },
    show: () =>
      showEnergy(null, {
        collective: apartments(3, labelCounts({ C: 1, D: 1, E: 1 })),
        buildingDetails: { ...details, dwellingCount: 3, levelCount: 1 },
      }),
  },
  {
    name: 'immeuble de 80 cases avec des libellés longs',
    scene: {
      details: longLabels,
      collective: apartments(
        80,
        labelCounts({ A: 10, B: 10, C: 10, D: 10, E: 10, F: 15, G: 15 }),
      ),
      buildingDetails: { ...details, dwellingCount: 80, levelCount: 10 },
      letter: null,
    },
    show: () =>
      showEnergy(null, {
        collective: apartments(
          80,
          labelCounts({ A: 10, B: 10, C: 10, D: 10, E: 10, F: 15, G: 15 }),
        ),
        buildingDetails: { ...details, dwellingCount: 80, levelCount: 10 },
      }),
  },
] as const;

it.each([360, 390, 960, 1280, 1600])(
  'separates the pastilles and keeps them off the letters at %i px',
  (width) => {
    stubWidth(width);
    for (const { scene, show } of cases) {
      const boxes = pastilleBoxes(scene, width);
      expect(boxes).toHaveLength(scene.collective === null ? 6 : 7);
      expect(boxesFit(boxes, 0, width)).toBe(true);
      const frameHeight = width >= 960 ? 452 : 310;
      for (const box of boxes) {
        expect(box.top).toBeGreaterThanOrEqual(0);
        expect(box.bottom).toBeLessThanOrEqual(frameHeight);
      }
      const letters = letterBoxes(show(), width);
      expect(letters.length).toBeGreaterThan(0);
      for (const pastille of boxes) {
        for (const letter of letters) {
          expect(meets(pastille, letter)).toBe(false);
        }
      }
      cleanup();
    }
  },
);
