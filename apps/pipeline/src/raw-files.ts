import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { z } from 'zod';

/** Creates `path` once: raw downloads are kept so that an extract can be replayed offline. */
export async function keepRawFile(
  path: string,
  produce: () => Promise<Buffer | string | undefined>,
): Promise<boolean> {
  if (existsSync(path)) {
    return true;
  }
  const content = await produce();
  if (content === undefined) {
    return false;
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
  return true;
}

export function toNdjson(rows: readonly unknown[]): string {
  return rows.map((row) => `${JSON.stringify(row)}\n`).join('');
}

export function featureCollection<T>(
  properties: z.ZodType<T>,
): z.ZodType<{ features: { properties: T; geometry: unknown }[] }> {
  return z.object({
    features: z.array(z.object({ properties, geometry: z.unknown() })),
  });
}
