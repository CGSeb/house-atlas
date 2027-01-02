import { AddressSearchResponseSchema } from '@house-atlas/shared';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { AddressSearchService } from './address-search.service.js';

interface FakeSelect {
  from: () => { where: () => Promise<unknown[]> & { orderBy: () => unknown } };
}

function fakeDatabase(selects: unknown[][]) {
  const limit = vi.fn<(count: number) => unknown>();
  let answered = 0;
  const select = vi
    .fn<() => FakeSelect>()
    .mockImplementation((): FakeSelect => {
      const rows = selects[answered] ?? [];
      answered += 1;
      const query = Object.assign(Promise.resolve(rows), {
        orderBy: () => query,
        limit: (count: number) => {
          limit(count);
          return query;
        },
      });
      return { from: () => ({ where: () => query }) };
    });
  const transaction = (
    run: (session: { select: FakeSelect }) => Promise<unknown>,
  ) => run({ select: select as unknown as FakeSelect });
  return { select, transaction, limit };
}

function serviceReturning(rows: unknown[], buildings: unknown[] = []) {
  const database = fakeDatabase([rows, buildings]);
  const service = new AddressSearchService(
    database as unknown as NodePgDatabase,
  );
  return { service, ...database };
}

describe('AddressSearchService', () => {
  it('turns an address into a readable suggestion with its position', async () => {
    const { service, limit } = serviceReturning(
      [
        {
          id: '31044_0329_00012',
          number: '12',
          street: 'Rue Floréal',
          postcode: '31130',
          city: 'Balma',
          longitude: 1.5,
          latitude: 43.6,
        },
      ],
      [{ id: '31044_0329_00012', rnbId: '1K3ZEF251TEQ' }],
    );

    const response = await service.search('12 rue floreal');

    expect(response).toEqual({
      suggestions: [
        {
          id: '31044_0329_00012',
          label: '12 Rue Floréal, 31130 Balma',
          rnbId: '1K3ZEF251TEQ',
          longitude: 1.5,
          latitude: 43.6,
        },
      ],
    });
    expect(AddressSearchResponseSchema.parse(response)).toEqual(response);
    expect(limit).toHaveBeenCalledWith(8);
  });

  it('leaves out the parts an address does not have', async () => {
    const { service } = serviceReturning([
      {
        id: 'a',
        number: null,
        street: 'Lieu-dit Le Bourg',
        postcode: null,
        city: 'Pechbusque',
        longitude: 1.4,
        latitude: 43.5,
      },
    ]);

    const { suggestions } = await service.search('bourg');

    expect(suggestions[0]?.label).toBe('Lieu-dit Le Bourg, Pechbusque');
  });

  it('does not query the database when nothing can be searched', async () => {
    const { service, select } = serviceReturning([]);

    expect(await service.search('---')).toEqual({ suggestions: [] });
    expect(select).not.toHaveBeenCalled();
  });

  it('lists the addresses of a building, in the order the database gives', async () => {
    const orderBy = vi.fn<() => Promise<unknown[]>>().mockResolvedValue([
      {
        id: '31044_0329_00014',
        number: '14',
        street: 'Rue Floréal',
        postcode: '31130',
        city: 'Balma',
        rnbId: '1K3ZEF251TEQ',
        longitude: 1.49534,
        latitude: 43.61425,
      },
    ]);
    const where = vi.fn<() => unknown>().mockReturnValue({ orderBy });
    const innerJoin = vi.fn<() => unknown>().mockReturnValue({ where });
    const from = vi.fn<() => unknown>().mockReturnValue({ innerJoin });
    const service = new AddressSearchService({
      select: vi.fn<() => unknown>().mockReturnValue({ from }),
    } as unknown as NodePgDatabase);

    expect(await service.ofBuilding('1K3ZEF251TEQ')).toEqual([
      {
        id: '31044_0329_00014',
        label: '14 Rue Floréal, 31130 Balma',
        rnbId: '1K3ZEF251TEQ',
        longitude: 1.49534,
        latitude: 43.61425,
      },
    ]);
  });

  it.each([
    [
      'gives one address with its building',
      [
        {
          id: '31044_0329_00014',
          number: '14',
          street: 'Rue Floréal',
          postcode: '31130',
          city: 'Balma',
          rnbId: '1K3ZEF251TEQ',
          longitude: 1.49534,
          latitude: 43.61425,
        },
      ],
      {
        id: '31044_0329_00014',
        label: '14 Rue Floréal, 31130 Balma',
        rnbId: '1K3ZEF251TEQ',
        longitude: 1.49534,
        latitude: 43.61425,
      },
    ],
    ['gives nothing for an unknown address', [], null],
  ])('%s', async (_, rows, expected) => {
    const where = vi.fn<() => Promise<unknown[]>>().mockResolvedValue(rows);
    const from = vi.fn<() => unknown>().mockReturnValue({ where });
    const service = new AddressSearchService({
      select: vi.fn<() => unknown>().mockReturnValue({ from }),
    } as unknown as NodePgDatabase);

    expect(await service.findOne('31044_0329_00014')).toEqual(expected);
  });
});
