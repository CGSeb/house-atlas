import type { NeighbourhoodPrices } from '@house-atlas/shared';
import { describe, expect, it } from 'vitest';
import { FRAME_WIDTH } from '@/lib/cross-section';
import {
  boxesFit,
  legendBox,
  legendsOf,
  SCROLLBAR_WIDTH,
} from '@/lib/drawing-legends';
import type { DataState } from '@/lib/use-neighbourhood-data';
import { leChateauPrices } from '../../../../test/neighbourhood-fixtures';
import { priceLegendItems, pricePoints } from './quartier-drawing';

describe('quartier price legends', () => {
  it.each([960, 1280, 1600])(
    'keeps the two legends left of the houses at %i px',
    (width) => {
      const states: DataState<NeighbourhoodPrices>[] = [
        { status: 'ready', data: leChateauPrices },
        { status: 'error' },
      ];
      const hidden = Math.max(
        0,
        (FRAME_WIDTH.wide - (width - SCROLLBAR_WIDTH)) / 2,
      );
      for (const prices of states) {
        const boxes = legendsOf(
          priceLegendItems(prices, false, pricePoints(null)),
        ).map(legendBox);
        expect(boxesFit(boxes, hidden, FRAME_WIDTH.wide / 2)).toBe(true);
      }
    },
  );
});
