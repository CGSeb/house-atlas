import { describe, expect, it } from 'vitest';
import { toRawBuilding } from './rnb.ts';

const building = {
  rnb_id: 'ABC',
  status: 'constructed',
  point: { coordinates: [1.5, 43.6] as [number, number] },
  shape: { type: 'Point', coordinates: [1.5, 43.6] },
  addresses: [{ id: '31044_0091_00009' }],
};

describe('toRawBuilding', () => {
  it('flattens a building', () => {
    expect(toRawBuilding(building)).toEqual({
      rnb_id: 'ABC',
      status: 'constructed',
      lon: 1.5,
      lat: 43.6,
      footprint: '{"type":"Point","coordinates":[1.5,43.6]}',
      address_ids: ['31044_0091_00009'],
    });
  });

  it('accepts a building without address', () => {
    expect(toRawBuilding({ ...building, addresses: null })).toMatchObject({
      address_ids: [],
    });
  });
});
