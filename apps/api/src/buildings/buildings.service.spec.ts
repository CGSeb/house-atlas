import { NotFoundException } from '@nestjs/common';
import { BuildingSchema } from '@house-atlas/shared';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { AddressSearchService } from '../address-search/address-search.service.js';
import { BuildingsService } from './buildings.service.js';

const address = {
  id: '31044_0329_00014',
  label: '14 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.49534,
  latitude: 43.61425,
};

function serviceFinding(rows: unknown[]) {
  const where = vi.fn<() => Promise<unknown[]>>().mockResolvedValue(rows);
  const joined = { leftJoin: vi.fn<() => unknown>(), where };
  joined.leftJoin.mockReturnValue(joined);
  const from = vi.fn<() => unknown>().mockReturnValue(joined);
  const ofBuilding = vi
    .fn<AddressSearchService['ofBuilding']>()
    .mockResolvedValue([address]);
  const service = new BuildingsService(
    {
      select: vi.fn<() => unknown>().mockReturnValue({ from }),
    } as unknown as NodePgDatabase,
    { ofBuilding } as unknown as AddressSearchService,
  );
  return { service, ofBuilding };
}

describe('BuildingsService', () => {
  it('gives a building with its latest labels and its addresses', async () => {
    const { service, ofBuilding } = serviceFinding([
      {
        rnbId: '1K3ZEF251TEQ',
        energyLabel: 'D',
        constructionYear: 2000,
        height: 7.5,
        levelCount: 2,
        diagnosisDate: '2023-03-01',
        usage: 'Résidentiel individuel',
      },
    ]);

    const building = await service.findOne('1K3ZEF251TEQ');

    expect(building).toEqual({
      rnbId: '1K3ZEF251TEQ',
      energyLabel: 'D',
      constructionYear: 2000,
      height: 7.5,
      levelCount: 2,
      diagnosisDate: '2023-03-01',
      usage: 'individualHousing',
      addresses: [address],
    });
    expect(BuildingSchema.parse(building)).toEqual(building);
    expect(ofBuilding).toHaveBeenCalledWith('1K3ZEF251TEQ');
  });

  it('gives no usage for a label that is not a known usage', async () => {
    const { service } = serviceFinding([
      {
        rnbId: '1K3ZEF251TEQ',
        energyLabel: null,
        constructionYear: null,
        height: null,
        levelCount: null,
        diagnosisDate: null,
        usage: 'constructor',
      },
    ]);

    const building = await service.findOne('1K3ZEF251TEQ');

    expect(building.usage).toBeNull();
  });

  it('reports an unknown building without looking for its addresses', async () => {
    const { service, ofBuilding } = serviceFinding([]);

    await expect(service.findOne('AAAAAAAAAAAA')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(ofBuilding).not.toHaveBeenCalled();
  });
});
