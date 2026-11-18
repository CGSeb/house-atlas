import { describe, expect, it } from 'vitest';
import { TABLES, insertSql } from './tables.ts';

describe('insertSql', () => {
  it('maps the extract columns to the table columns', () => {
    const sql = insertSql({
      table: 'place',
      source: { id: 'text', lon: 'double precision' },
      target: { id: 'r.id', geom: 'ST_Point(r.lon, 0)' },
    });
    expect(sql).toBe(
      'INSERT INTO "place" ("id", "geom") SELECT r.id, ST_Point(r.lon, 0) FROM json_to_recordset($1::json) AS r("id" text, "lon" double precision)',
    );
  });

  it('never loads a street address with a sale', () => {
    const sale = TABLES.find(({ table }) => table === 'property_sale');
    expect(Object.keys(sale?.target ?? {})).not.toContain('street');
  });
});
