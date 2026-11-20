import { deflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { unzipEntry } from './zip.ts';

interface File {
  name: string;
  content: string;
  deflate: boolean;
}

function zipOf(files: File[]): Buffer {
  const locals: Buffer[] = [];
  const directory: Buffer[] = [];
  let offset = 0;
  for (const file of files) {
    const name = Buffer.from(file.name);
    const raw = Buffer.from(file.content);
    const data = file.deflate ? deflateRawSync(raw) : raw;
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(file.deflate ? 8 : 0, 8);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(name.length, 26);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(file.deflate ? 8 : 0, 10);
    entry.writeUInt32LE(data.length, 20);
    entry.writeUInt32LE(raw.length, 24);
    entry.writeUInt16LE(name.length, 28);
    entry.writeUInt32LE(offset, 42);
    locals.push(local, name, data);
    directory.push(entry, name);
    offset += local.length + name.length + data.length;
  }
  const directoryBytes = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(directoryBytes.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directoryBytes, end]);
}

const archive = zipOf([
  { name: 'azi_2026.csv', content: 'a;b\n1;2\n', deflate: true },
  { name: 'catnat_2026.csv', content: 'id;code\nX;31044\n', deflate: true },
  { name: 'tim_2026.csv', content: 'stored;text\n', deflate: false },
]);

describe('unzipEntry', () => {
  it('inflates the first entry whose name matches', () => {
    const csv = unzipEntry(archive, (name) => name.startsWith('catnat_'));
    expect(csv.toString('utf8')).toBe('id;code\nX;31044\n');
  });

  it('reads a stored entry', () => {
    const csv = unzipEntry(archive, (name) => name.startsWith('tim_'));
    expect(csv.toString('utf8')).toBe('stored;text\n');
  });

  it('fails when no entry matches', () => {
    expect(() => unzipEntry(archive, (name) => name === 'pprn.csv')).toThrow(
      'No matching entry',
    );
  });

  it('refuses what is not a zip archive', () => {
    expect(() =>
      unzipEntry(Buffer.from('not a zip at all, sorry'), () => true),
    ).toThrow('Not a zip archive');
  });
});
