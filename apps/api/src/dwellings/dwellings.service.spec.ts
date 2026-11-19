import { NotFoundException } from '@nestjs/common';
import { type AddressSuggestion, DwellingSchema } from '@house-atlas/shared';
import type { SQL } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { PgDialect } from 'drizzle-orm/pg-core';
import type { AddressSearchService } from '../address-search/address-search.service.js';
import { DwellingsService } from './dwellings.service.js';

const address = {
  id: '31044_0329_00018',
  label: '18 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.49534,
  latitude: 43.61425,
};

const diagnosis = {
  issuedOn: '2023-04-18',
  energyLabel: 'D',
  climateLabel: 'D',
  buildingType: 'maison',
  constructionYear: 2000,
  livingArea: 79.3,
};

/** A query builder whose every step can also be awaited, as Drizzle's are. */
function query(rows: unknown[], orders: SQL[][] = []): unknown {
  const step = (): unknown =>
    Object.assign(Promise.resolve(rows), {
      from: step,
      innerJoin: step,
      leftJoin: step,
      where: step,
      orderBy: (...order: SQL[]) => {
        orders.push(order);
        return step();
      },
      limit: step,
    });
  return step();
}

function serviceFinding(
  found: AddressSuggestion | null,
  [diagnoses, parcels, zones]: unknown[][],
) {
  const diagnosisOrder: SQL[][] = [];
  const select = vi
    .fn<() => unknown>()
    .mockReturnValueOnce(query(diagnoses ?? [], diagnosisOrder))
    .mockReturnValueOnce(query(parcels ?? []))
    .mockReturnValueOnce(query(zones ?? []));
  const findOne = vi
    .fn<AddressSearchService['findOne']>()
    .mockResolvedValue(found);
  const service = new DwellingsService(
    { select } as unknown as NodePgDatabase,
    { findOne } as unknown as AddressSearchService,
  );
  return { service, select, findOne, diagnosisOrder };
}

describe('DwellingsService', () => {
  it('gives an address with its latest diagnosis, its parcels and its IRIS zone', async () => {
    const { service, findOne } = serviceFinding(address, [
      [diagnosis],
      [{ id: '31044000CB0555', area: 512 }],
      [{ code: '310440101', name: 'Centre' }],
    ]);

    const dwelling = await service.findOne('31044_0329_00018');

    expect(dwelling).toEqual({
      address,
      diagnosis,
      parcels: [{ id: '31044000CB0555', area: 512 }],
      iris: { code: '310440101', name: 'Centre' },
    });
    expect(DwellingSchema.parse(dwelling)).toEqual(dwelling);
    expect(findOne).toHaveBeenCalledWith('31044_0329_00018');
  });

  it('says what the data does not hold', async () => {
    const { service } = serviceFinding({ ...address, rnbId: null }, [
      [],
      [],
      [],
    ]);

    expect(await service.findOne('31044_0329_00018')).toEqual({
      address: { ...address, rnbId: null },
      diagnosis: null,
      parcels: [],
      iris: null,
    });
  });

  it('reports an unknown address without reading anything else', async () => {
    const { service, select } = serviceFinding(null, []);

    await expect(service.findOne('31044_9999_99999')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(select).not.toHaveBeenCalled();
  });

  it('prefers the latest diagnosis with an energy label, as the map does', async () => {
    const { service, diagnosisOrder } = serviceFinding(address, [[], [], []]);

    await service.findOne('31044_0329_00018');

    const [first] = diagnosisOrder[0] ?? [];
    expect(first).toBeDefined();
    const rendered =
      first === undefined ? '' : new PgDialect().sqlToQuery(first).sql;
    expect(rendered).toBe('"energy_diagnosis"."energy_label" IS NULL');
  });
});
