import { inflateRawSync } from 'node:zlib';

const END_OF_DIRECTORY = 0x06054b50;
const DIRECTORY_ENTRY = 0x02014b50;
const LOCAL_HEADER = 0x04034b50;
const STORED = 0;
const DEFLATED = 8;

interface ZipEntry {
  name: string;
  method: number;
  compressedSize: number;
  headerOffset: number;
}

function endOfDirectory(zip: Buffer): number {
  for (let offset = zip.length - 22; offset >= 0; offset -= 1) {
    if (zip.readUInt32LE(offset) === END_OF_DIRECTORY) return offset;
  }
  throw new Error('Not a zip archive');
}

function entries(zip: Buffer): ZipEntry[] {
  const end = endOfDirectory(zip);
  const count = zip.readUInt16LE(end + 10);
  const found: ZipEntry[] = [];
  let offset = zip.readUInt32LE(end + 16);
  for (let index = 0; index < count; index += 1) {
    if (zip.readUInt32LE(offset) !== DIRECTORY_ENTRY) {
      throw new Error('Corrupt zip directory');
    }
    const nameLength = zip.readUInt16LE(offset + 28);
    found.push({
      name: zip.toString('utf8', offset + 46, offset + 46 + nameLength),
      method: zip.readUInt16LE(offset + 10),
      compressedSize: zip.readUInt32LE(offset + 20),
      headerOffset: zip.readUInt32LE(offset + 42),
    });
    offset +=
      46 +
      nameLength +
      zip.readUInt16LE(offset + 30) +
      zip.readUInt16LE(offset + 32);
  }
  return found;
}

function content(zip: Buffer, entry: ZipEntry): Buffer {
  const header = entry.headerOffset;
  if (zip.readUInt32LE(header) !== LOCAL_HEADER) {
    throw new Error(`Corrupt zip entry ${entry.name}`);
  }
  const start =
    header + 30 + zip.readUInt16LE(header + 26) + zip.readUInt16LE(header + 28);
  const data = zip.subarray(start, start + entry.compressedSize);
  if (entry.method === STORED) return Buffer.from(data);
  if (entry.method === DEFLATED) return inflateRawSync(data);
  throw new Error(`Unsupported zip method ${entry.method} for ${entry.name}`);
}

export function unzipEntry(
  zip: Buffer,
  matches: (name: string) => boolean,
): Buffer {
  const entry = entries(zip).find(({ name }) => matches(name));
  if (entry === undefined) {
    throw new Error('No matching entry in the zip archive');
  }
  return content(zip, entry);
}
