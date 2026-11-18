import { describe, expect, it } from 'vitest';
import { frozenTable } from './load.ts';

describe('frozenTable', () => {
  it('refuses a table missing from the manifest', () => {
    const manifest = { retrievedOn: '2026-11-18', communes: [], tables: [] };
    expect(() => frozenTable(manifest, 'address')).toThrow('no table address');
  });
});
