import { describe, expect, it } from 'vitest';
import {
  DAM,
  DIVIDER,
  MAX_RISKS,
  RISK_STROKE,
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
      const slot = (frame.width / 2 - DIVIDER.gap) / MAX_RISKS;
      for (const shape of SHAPES) {
        const slots = riskSlots(frame, Array(MAX_RISKS).fill(shape));
        slots.forEach(({ x, scale }, index) => {
          const [left, right] = EXTENT[shape];
          const start = frame.width / 2 + DIVIDER.gap + index * slot;
          expect(x + left * scale).toBeGreaterThan(start);
          expect(x + right * scale).toBeLessThan(start + slot);
        });
      }
    },
  );

  it.each(['wide', 'phone'] as const)(
    'keeps the ink of every risk clear of the divider and of its neighbours, %s',
    (name) => {
      const frame = RISKS_FRAMES[name];
      const dividerEdge = frame.width / 2 + DIVIDER.strokeWidth / 2;
      for (const shape of SHAPES) {
        const [left, right] = EXTENT[shape];
        const inks = riskSlots(frame, Array(MAX_RISKS).fill(shape)).map(
          ({ x, scale }) => ({
            left: x + (left - RISK_STROKE / 2) * scale,
            right: x + (right + RISK_STROKE / 2) * scale,
          }),
        );
        const edges = [
          dividerEdge,
          ...inks.flatMap((ink) => [ink.left, ink.right]),
          frame.width,
        ];
        expect(inks[0]?.left).toBeGreaterThan(dividerEdge + 4);
        edges.slice(1).forEach((edge, index) => {
          expect(edge).toBeGreaterThan(edges[index] ?? 0);
        });
      }
    },
  );

  it('sets each risk on the grass', () => {
    const [slot] = riskSlots(RISKS_FRAMES.wide, ['water']);

    expect(slot?.y).toBe(RISKS_FRAMES.wide.ground + 7);
  });
});
