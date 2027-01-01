import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checkSaleUsage } from './check-product.ts';

describe('checkSaleUsage', () => {
  let root: string;

  const write = (path: string, text: string): void => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'product-'));
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it('refuses sales read by the front or another API feature', () => {
    write('apps/web/src/lib/sales.ts', 'fetch("/property_sale")');
    write('apps/api/src/dwelling/dwelling.service.ts', 'propertySale');
    expect(checkSaleUsage(root)).toHaveLength(2);
  });

  it('accepts the schema and the neighbourhood aggregates', () => {
    write('apps/api/src/db/schema.ts', 'propertySale');
    write(
      'apps/api/src/neighbourhood-prices/neighbourhood-prices.service.ts',
      'propertySale',
    );
    expect(checkSaleUsage(root)).toEqual([]);
  });
});
