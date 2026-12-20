import { describe, expect, it } from 'vitest';
import { zoneMapPosition } from './zone-outline';

const square = (side: number): string =>
  `M 0 0 L ${side} 0 ${side} ${-side} 0 ${-side} Z`;

const zoomOf = (position: string | null): number =>
  Number(position?.split('/')[0]);

describe('the map position of a zone', () => {
  it('stays at the zoom where the neighbourhoods are drawn for a tiny zone', () => {
    expect(zoomOf(zoneMapPosition(square(10)))).toBe(13.99);
    expect(zoomOf(zoneMapPosition('M 5 5 Z'))).toBe(13.99);
  });

  it('does not zoom out of the neighbourhoods for a huge zone', () => {
    expect(zoomOf(zoneMapPosition(square(500_000)))).toBe(10);
  });

  it('zooms in less on a bigger zone', () => {
    expect(zoomOf(zoneMapPosition(square(20_000)))).toBeLessThan(
      zoomOf(zoneMapPosition(square(5_000))),
    );
  });

  it('centres the view on the zone', () => {
    expect(zoneMapPosition(square(2_000))).toMatch(
      /^[\d.]+\/0\.00898\/0\.00898\/0\/50$/,
    );
  });

  it('has no position for a path without coordinates', () => {
    expect(zoneMapPosition('')).toBeNull();
  });
});
