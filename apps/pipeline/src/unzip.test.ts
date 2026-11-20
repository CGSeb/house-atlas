import { deflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { readZipEntry } from './unzip.ts';

interface Member {
  name: string;
  content: string;
  method: 0 | 8;
}

function zipOf(members: Member[]): Buffer {
  const locals: Buffer[] = [];
  const directory: Buffer[] = [];
  let offset = 0;
  for (const { name, content, method } of members) {
    const raw = Buffer.from(content);
    const data = method === 8 ? deflateRawSync(raw) : raw;
    const fileName = Buffer.from(name);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(method, 8);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(fileName.length, 26);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(method, 10);
    entry.writeUInt32LE(data.length, 20);
    entry.writeUInt32LE(raw.length, 24);
    entry.writeUInt16LE(fileName.length, 28);
    entry.writeUInt32LE(offset, 42);
    locals.push(local, fileName, data);
    directory.push(entry, fileName);
    offset += local.length + fileName.length + data.length;
  }
  const directoryBytes = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(members.length, 8);
  end.writeUInt16LE(members.length, 10);
  end.writeUInt32LE(directoryBytes.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directoryBytes, end]);
}

const archive = zipOf([
  { name: 'agency.txt', content: 'agency_id\nnetwork:1\n', method: 0 },
  {
    name: 'stops.txt',
    content: 'stop_id,stop_name\nSA_1,Montjoie\n',
    method: 8,
  },
]);

describe('readZipEntry', () => {
  it('reads a deflated file', () => {
    expect(readZipEntry(archive, 'stops.txt')?.toString()).toBe(
      'stop_id,stop_name\nSA_1,Montjoie\n',
    );
  });

  it('reads a stored file', () => {
    expect(readZipEntry(archive, 'agency.txt')?.toString()).toBe(
      'agency_id\nnetwork:1\n',
    );
  });

  it('answers undefined for a missing file', () => {
    expect(readZipEntry(archive, 'routes.txt')).toBeUndefined();
  });

  it('refuses what is not a zip archive', () => {
    expect(() => readZipEntry(Buffer.from('not a zip'), 'stops.txt')).toThrow(
      'Not a zip archive',
    );
  });
});
