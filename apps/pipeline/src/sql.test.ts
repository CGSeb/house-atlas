import { describe, expect, it } from 'vitest';
import { readNdjson, sqlList, sqlString } from './sql.ts';

describe('sql helpers', () => {
  it('escapes quotes', () => {
    expect(sqlString("l'île")).toBe("'l''île'");
  });

  it('builds a list', () => {
    expect(sqlList(['a', 'b'])).toBe("['a', 'b']");
  });

  it('reads newline-delimited JSON with explicit columns', () => {
    expect(readNdjson('/x.ndjson', { id: 'VARCHAR' })).toBe(
      "read_json('/x.ndjson', format = 'newline_delimited', columns = {'id': 'VARCHAR'})",
    );
  });
});
