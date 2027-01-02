import { Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { type Territory, TerritorySchema } from '@house-atlas/shared';
import pg from 'pg';
import { type TestDatabase, createTestDatabase } from './database.js';

const INSERT_ZONE = `
  INSERT INTO iris_zone (code, commune_code, name, kind, geom)
  VALUES ($1, '31555', $1, 'H', ST_Multi(ST_MakeEnvelope(1.44, 43.6, 1.45, 43.61, 4326)))
`;

describe('GET /territory cache publication (e2e, real PostGIS)', () => {
  let database: TestDatabase;
  let app: NestNodeApplication;
  let client: pg.Client;
  let observer: pg.Client;

  beforeAll(async () => {
    database = await createTestDatabase();
    process.env['DATABASE_URL'] = database.url;
    const { AppModule } = await import('../src/app.module.js');
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication<NestNodeApplication>(
      new NodeAdapter(),
    );
    await app.init();
    client = new pg.Client({ connectionString: database.url });
    observer = new pg.Client({ connectionString: database.url });
    await client.connect();
    await observer.connect();
  });

  afterAll(async () => {
    await app.close();
    await client.end();
    await observer.end();
    await database.drop();
  });

  beforeEach(async () => {
    await client.query('TRUNCATE iris_zone, building, energy_diagnosis');
    await client.query(INSERT_ZONE, ['315550001']);
    await client.query('TRUNCATE territory_cache');
  });

  const get = async (): Promise<Territory> => {
    const response = await app.inject({ method: 'GET', url: '/territory' });
    expect(response.statusCode).toBe(200);
    return TerritorySchema.parse(response.json());
  };

  const codes = ({ outline }: Territory): string[] | undefined =>
    outline?.zones.map(({ code }) => code);

  const readBlocked = async (): Promise<void> => {
    for (;;) {
      const { rowCount } = await observer.query(
        "SELECT 1 FROM pg_stat_activity WHERE datname = current_database() AND wait_event_type = 'Lock'",
      );
      if (rowCount !== 0) return;
    }
  };

  it.each([
    { end: 'COMMIT', expected: ['315550002', '315550003'] },
    { end: 'ROLLBACK', expected: ['315550001'] },
  ])(
    'answers a whole territory to a first read caught in a reload ended by $end',
    async ({ end, expected }) => {
      await client.query('BEGIN');
      await client.query('TRUNCATE iris_zone, building, energy_diagnosis');
      await client.query(INSERT_ZONE, ['315550002']);
      await client.query(INSERT_ZONE, ['315550003']);
      const reading = get();
      await readBlocked();
      await client.query(end);
      const during = await reading;
      expect(during.neighbourhoods).toBe(expected.length);
      expect(codes(during)).toEqual(expected);
      expect(await get()).toEqual(during);
    },
  );

  it('serves the stored answer instead of counting again', async () => {
    await get();
    await client.query(
      "UPDATE territory_cache SET payload = jsonb_set(payload, '{buildings}', '12345')",
    );
    expect((await get()).buildings).toBe(12345);
  });

  it('replaces a stored answer that no longer fits the contract', async () => {
    const expected = await get();
    await client.query("UPDATE territory_cache SET payload = '{}'");
    expect(await get()).toEqual(expected);
    const { rows } = await client.query('SELECT payload FROM territory_cache');
    expect(rows).toEqual([{ payload: expected }]);
  });

  it('keeps a more recent stored answer', async () => {
    const expected = await get();
    await client.query(
      "UPDATE territory_cache SET version = version + 1, payload = '{}'",
    );
    expect(await get()).toEqual(expected);
    const { rows } = await client.query('SELECT payload FROM territory_cache');
    expect(rows).toEqual([{ payload: {} }]);
  });

  it('still answers when the result cannot be stored', async () => {
    const warn = vi
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => undefined);
    await client.query(
      'ALTER TABLE territory_cache ADD CONSTRAINT refuse_all CHECK (false)',
    );
    try {
      expect((await get()).neighbourhoods).toBe(1);
      expect(warn).toHaveBeenCalledOnce();
    } finally {
      await client.query(
        'ALTER TABLE territory_cache DROP CONSTRAINT refuse_all',
      );
      warn.mockRestore();
    }
  });
});
