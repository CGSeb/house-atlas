import {
  type HeatNetworkRecord,
  buildingHeatNetwork,
} from './building-heat-network.js';

const heatNetworkOf = (record: Partial<HeatNetworkRecord>) =>
  buildingHeatNetwork({
    heatNetworkDistance: null,
    heatNetworkPlanned: null,
    inHeatNetworkPriorityArea: null,
    ...record,
  });

describe('buildingHeatNetwork', () => {
  it.each([
    ['connected'],
    ['under100m'],
    ['from100To200m'],
    ['from200To400m'],
  ] as const)('gives the distance %s outside a priority area', (distance) => {
    expect(
      heatNetworkOf({
        heatNetworkDistance: distance,
        heatNetworkPlanned: false,
        inHeatNetworkPriorityArea: false,
      }),
    ).toEqual({ distance, planned: false, priorityArea: false });
  });

  it.each([[null], ['over400m'], ['far']])(
    'has no heat network for the distance %s outside a priority area',
    (distance) => {
      expect(
        heatNetworkOf({
          heatNetworkDistance: distance,
          heatNetworkPlanned: true,
          inHeatNetworkPriorityArea: false,
        }),
      ).toBeNull();
      expect(heatNetworkOf({ heatNetworkDistance: distance })).toBeNull();
    },
  );

  it('keeps a far or unknown distance in a priority area', () => {
    expect(
      heatNetworkOf({
        heatNetworkDistance: 'over400m',
        inHeatNetworkPriorityArea: true,
      }),
    ).toEqual({ distance: 'over400m', planned: null, priorityArea: true });
    expect(heatNetworkOf({ inHeatNetworkPriorityArea: true })).toEqual({
      distance: null,
      planned: null,
      priorityArea: true,
    });
  });

  it('reads an empty priority area as outside one', () => {
    expect(
      heatNetworkOf({
        heatNetworkDistance: 'under100m',
        heatNetworkPlanned: true,
      }),
    ).toEqual({ distance: 'under100m', planned: true, priorityArea: false });
  });
});
