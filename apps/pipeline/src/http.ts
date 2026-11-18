import { setTimeout as sleep } from 'node:timers/promises';
import { z } from 'zod';

const USER_AGENT = 'house-atlas-pipeline';
const MAX_ATTEMPTS = 4;
const RETRY_DELAY_MS = 2000;

async function request(url: string): Promise<Response> {
  for (let attempt = 1; ; attempt += 1) {
    const response = await fetch(url, {
      headers: { 'user-agent': USER_AGENT },
    });
    const retryable = response.status === 429 || response.status >= 500;
    if (!retryable || attempt === MAX_ATTEMPTS) {
      return response;
    }
    await sleep(RETRY_DELAY_MS * attempt);
  }
}

/** The body of `url`, or undefined when it does not exist. */
export async function fetchBytes(url: string): Promise<Buffer | undefined> {
  const response = await request(url);
  if (response.status === 404) {
    return undefined;
  }
  if (!response.ok) {
    throw new Error(`${url} answered ${response.status}`);
  }
  return Buffer.from(await response.arrayBuffer());
}

export async function fetchJson<T>(
  url: string,
  schema: z.ZodType<T>,
): Promise<T> {
  const body = await fetchBytes(url);
  if (body === undefined) {
    throw new Error(`${url} does not exist`);
  }
  return schema.parse(JSON.parse(body.toString('utf8')));
}

/** Follows the `next` links of a paginated API and returns every result. */
export async function fetchAllPages<T>(
  firstUrl: string,
  item: z.ZodType<T>,
): Promise<T[]> {
  const pageSchema = z.object({
    next: z.string().nullish(),
    results: z.array(item),
  });
  const items: T[] = [];
  let url: string | null | undefined = firstUrl;
  while (typeof url === 'string') {
    const page: z.infer<typeof pageSchema> = await fetchJson(url, pageSchema);
    items.push(...page.results);
    url = page.results.length > 0 ? page.next : undefined;
  }
  return items;
}
