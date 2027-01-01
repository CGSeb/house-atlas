import { describe, expect, it } from 'vitest';
import { databaseAddress } from './db-ping.ts';

describe('databaseAddress', () => {
  it('reads the host and port of the database URL', () => {
    expect(databaseAddress('postgres://u:p@localhost:5433/db')).toEqual({
      host: 'localhost',
      port: 5433,
    });
  });

  it('falls back to the Postgres port when the URL has none', () => {
    expect(databaseAddress('postgresql://u:p@db.example/db')).toEqual({
      host: 'db.example',
      port: 5432,
    });
  });
});
