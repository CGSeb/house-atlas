import { join } from 'node:path';
import axe from 'axe-core';
import type { Locator, Page } from 'playwright-core';
import { z } from 'zod';
import { type Cli, UsageError, option, requireOption } from './cli.ts';
import { pagePoint, parseMapView } from './map-view.ts';
import { waitFor } from './processes.ts';
import type { BrowserAction } from './vocabulary.ts';

export interface ActionContext {
  page: Page;
  cli: Cli;
  base: string;
  evidenceDir: string;
  locate: () => Locator;
}

const TIMEOUT_MS = 10_000;
const MAP_IDLE_TIMEOUT_MS = 30_000;

/** Turns `--url /path` into a page of the launched front; any other site is refused. */
function target(base: string, url: string): string {
  if (url.startsWith('/')) {
    return `${base}${url}`;
  }
  if (url.startsWith(base)) {
    return url;
  }
  throw new UsageError(
    `refusing to drive ${url}: only pages of ${base} are driven`,
  );
}

function evidencePath(context: ActionContext): string {
  const name = requireOption(context.cli, 'path');
  if (name.includes('/') || name.includes('..')) {
    throw new UsageError(
      '--path is a file name, saved under the feature evidence folder',
    );
  }
  return join(context.evidenceDir, name);
}

/** Counts the distinct colors of a PNG by decoding it in the page, where canvas APIs exist. */
export async function distinctColors(page: Page, png: Buffer): Promise<number> {
  return page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = new OffscreenCanvas(image.width, image.height);
    const context = canvas.getContext('2d');
    context?.drawImage(image, 0, 0);
    const pixels =
      context?.getImageData(0, 0, image.width, image.height).data ??
      new Uint8ClampedArray();
    const colors = new Set<number>();
    for (let index = 0; index < pixels.length; index += 4 * 37) {
      colors.add(
        ((pixels[index] ?? 0) << 16) |
          ((pixels[index + 1] ?? 0) << 8) |
          (pixels[index + 2] ?? 0),
      );
    }
    return colors.size;
  }, png.toString('base64'));
}

/**
 * A drawn map has many colors; a blank or failed WebGL canvas has one or two.
 * With --path, saves the element as it looked when painted: a later `screenshot` call opens a new page, before the map draws.
 */
async function expectPainted(context: ActionContext): Promise<unknown> {
  const minimum = Number(option(context.cli, 'min-colors') ?? '24');
  let colors = 0;
  let png: Buffer = Buffer.alloc(0);
  await waitFor(
    async () => {
      png = await context.locate().screenshot();
      colors = await distinctColors(context.page, png);
      return colors >= minimum;
    },
    20_000,
    () =>
      `the element shows ${colors} distinct colors, expected at least ${minimum}: it is not painted`,
  );
  if (option(context.cli, 'path') === undefined) {
    return { colors, minimum };
  }
  const path = evidencePath(context);
  const { writeFileSync } = await import('node:fs');
  writeFileSync(path, png);
  return { colors, minimum, saved: path };
}

const AxeResultSchema = z.array(
  z.object({ id: z.string(), impact: z.string().nullish(), help: z.string() }),
);

/** Serious accessibility problems of the page as drawn, contrast included. */
async function expectAccessible({ page }: ActionContext): Promise<unknown> {
  await page.addScriptTag({ content: axe.source });
  const violations = AxeResultSchema.parse(
    await page.evaluate(
      `axe.run(document, { exclude: [['canvas']] }).then((r) => r.violations.map(({ id, impact, help }) => ({ id, impact, help })))`,
    ),
  ).filter(({ impact }) => impact === 'serious' || impact === 'critical');
  if (violations.length > 0) {
    throw new Error(`accessibility problems: ${JSON.stringify(violations)}`);
  }
  return { violations: 0 };
}

async function clickMap({
  page,
  cli,
  locate,
}: ActionContext): Promise<unknown> {
  const box = await locate().boundingBox();
  if (box === null) {
    throw new UsageError('the map is not on the page');
  }
  const point = pagePoint(parseMapView(page.url()), box, {
    lon: Number(requireOption(cli, 'lon')),
    lat: Number(requireOption(cli, 'lat')),
  });
  await page.mouse.click(point.x, point.y);
  return point;
}

async function expectMapIdle({ locate }: ActionContext): Promise<void> {
  let busy: string | null = null;
  await waitFor(
    async () => {
      busy = await locate().getAttribute('aria-busy');
      return busy === 'false';
    },
    MAP_IDLE_TIMEOUT_MS,
    () => `the map is still drawing (aria-busy is ${String(busy)})`,
  );
}

async function expectMapView({ page, cli }: ActionContext): Promise<unknown> {
  const minimum = Number(requireOption(cli, 'min-zoom'));
  await waitFor(
    () => Promise.resolve(new URL(page.url()).hash !== ''),
    TIMEOUT_MS,
    () => `no map position in ${page.url()}`,
  );
  const view = parseMapView(page.url());
  if (view.zoom < minimum) {
    throw new Error(
      `the map zoom is ${view.zoom}, expected at least ${minimum}`,
    );
  }
  return view;
}

async function expectValue({ locate, cli }: ActionContext): Promise<unknown> {
  const expected = requireOption(cli, 'value');
  const field = locate().first();
  let actual = '';
  await waitFor(
    async () => {
      actual = await field.inputValue({ timeout: TIMEOUT_MS });
      return actual === expected;
    },
    TIMEOUT_MS,
    () => `the field holds "${actual}", expected "${expected}"`,
  );
  return { value: actual };
}

export const ACTIONS: Record<
  BrowserAction,
  (context: ActionContext) => Promise<unknown>
> = {
  goto: async ({ page, cli, base }) =>
    page
      .goto(target(base, requireOption(cli, 'url')))
      .then((response) => ({ status: response?.status() })),
  click: async ({ locate }) => locate().first().click({ timeout: TIMEOUT_MS }),
  fill: async ({ locate, cli }) =>
    locate().first().fill(requireOption(cli, 'value'), { timeout: TIMEOUT_MS }),
  press: async ({ page, cli }) =>
    page.keyboard.press(requireOption(cli, 'key')),
  'expect-text': async ({ page, cli }) =>
    page
      .getByText(requireOption(cli, 'text'))
      .first()
      .waitFor({ timeout: TIMEOUT_MS }),
  'expect-no-text': async ({ page, cli }) =>
    page
      .getByText(requireOption(cli, 'text'))
      .first()
      .waitFor({ state: 'hidden', timeout: TIMEOUT_MS }),
  'expect-visible': async ({ locate }) =>
    locate().first().waitFor({ state: 'visible', timeout: TIMEOUT_MS }),
  'expect-value': expectValue,
  'expect-url': async ({ page, cli, base }) =>
    page.waitForURL(target(base, requireOption(cli, 'url')), {
      timeout: TIMEOUT_MS,
    }),
  'expect-painted': expectPainted,
  'expect-accessible': expectAccessible,
  'expect-map-idle': expectMapIdle,
  'expect-map-view': expectMapView,
  'click-map': clickMap,
  snapshot: async (context) => {
    const path = evidencePath(context);
    const { writeFileSync } = await import('node:fs');
    writeFileSync(path, await context.page.locator('body').ariaSnapshot());
    return { saved: path };
  },
  screenshot: async (context) => {
    const path = evidencePath(context);
    await context.page.screenshot({ path, fullPage: true });
    return { saved: path };
  },
};
