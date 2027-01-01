import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { fileHash, parquetFile, readManifest } from './manifest.ts';

describe('fileHash', () => {
  it('matches the hashes the extract wrote in the manifest', () => {
    for (const { table, sha256 } of readManifest().tables) {
      expect(fileHash(parquetFile(table))).toBe(sha256);
    }
  });

  it('refuses a missing file with the file-system error', () => {
    const directory = mkdtempSync(join(tmpdir(), 'house-atlas-hash-'));
    expect(() => fileHash(join(directory, 'missing.parquet'))).toThrow(
      /ENOENT: no such file or directory/,
    );
    rmSync(directory, { recursive: true, force: true });
  });

  it('hashes an empty file as the empty SHA-256', () => {
    const directory = mkdtempSync(join(tmpdir(), 'house-atlas-hash-'));
    const path = join(directory, 'empty.parquet');
    writeFileSync(path, '');
    expect(fileHash(path)).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    );
    rmSync(directory, { recursive: true, force: true });
  });

  it('hashes a file larger than one block like the whole-file digest', () => {
    const directory = mkdtempSync(join(tmpdir(), 'house-atlas-hash-'));
    const path = join(directory, 'large.parquet');
    const content = Buffer.alloc(2 * 1024 * 1024 + 12_345, 7);
    writeFileSync(path, content);
    expect(fileHash(path)).toBe(
      createHash('sha256').update(content).digest('hex'),
    );
    rmSync(directory, { recursive: true, force: true });
  });
});
