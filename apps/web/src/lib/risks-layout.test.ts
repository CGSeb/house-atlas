import { describe, expect, it } from 'vitest';
import {
  DAM,
  MAX_RISKS,
  RISKS_FRAMES,
  type RiskShape,
  SIGN,
  WATER,
  riskSlots,
} from './risks-layout';

const EXTENT: Record<RiskShape, [number, number]> = {
  water: [-WATER.halfWidth, WATER.halfWidth],
  dam: [DAM.left, DAM.left + DAM.bottom + DAM.reservoir.width],
  sign: [-SIGN.side / 2, SIGN.side / 2],
};

const SHAPES: readonly RiskShape[] = ['water', 'dam', 'sign'];

describe('the risk slots', () => {
  it.each(['wide', 'phone'] as const)(
    'keeps every risk inside its own slot of the right half, %s',
    (name) => {
      const frame = RISKS_FRAMES[name];
      const slot = frame.width / 2 / MAX_RISKS;
      for (const shape of SHAPES) {
        const slots = riskSlots(frame, Array(MAX_RISKS).fill(shape));
        slots.forEach(({ x, scale }, index) => {
          const [left, right] = EXTENT[shape];
          const start = frame.width / 2 + index * slot;
          expect(x + left * scale).toBeGreaterThan(start);
          expect(x + right * scale).toBeLessThan(start + slot);
        });
      }
    },
  );

  it('sets each risk on the grass', () => {
    const [slot] = riskSlots(RISKS_FRAMES.wide, ['water']);

    expect(slot?.y).toBe(RISKS_FRAMES.wide.ground + 7);
  });
});
