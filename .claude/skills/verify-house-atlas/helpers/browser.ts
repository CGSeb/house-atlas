import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import type { BrowserContext, Locator, Page } from 'playwright-core';
import { z } from 'zod';
import { ACTIONS } from './browser-actions.ts';
import { connectBrowser } from './browser-connection.ts';
import { failRequests } from './failing-requests.ts';
import { type Cli, UsageError, flag, oneOf, option, out } from './cli.ts';
import { offlineStyle } from './offline-basemap.ts';
import {
  type RunState,
  evidenceRoot,
  readCurrentState,
  runDir,
  urls,
} from './state.ts';
import { BROWSER_ACTIONS } from './vocabulary.ts';

/** Roles accepted by `--role`: the ARIA roles this app uses, extended when a sheet needs another. */
const ROLES = [
  'alert',
  'banner',
  'button',
  'checkbox',
  'combobox',
  'dialog',
  'heading',
  'img',
  'link',
  'list',
  'listitem',
  'main',
  'navigation',
  'option',
  'region',
  'searchbox',
  'status',
  'tab',
  'textbox',
] as const;

const SessionSchema = z.object({ url: z.string().optional() });

function locatorFor(page: Page, cli: Cli): () => Locator {
  return () => {
    const testId = option(cli, 'testid');
    if (testId !== undefined) {
      return page.getByTestId(testId);
    }
    const role = oneOf(option(cli, 'role'), ROLES, '--role');
    const name = option(cli, 'name');
    return page.getByRole(
      role,
      name === undefined ? {} : { name, exact: flag(cli, 'exact') },
    );
  };
}

function readSession(state: RunState): z.infer<typeof SessionSchema> {
  const file = join(runDir(state.runId), 'browser-session.json');
  return existsSync(file)
    ? SessionSchema.parse(JSON.parse(readFileSync(file, 'utf8')))
    : {};
}

function viewport(cli: Cli): { width: number; height: number } {
  const [width = 1280, height = 800] = (option(cli, 'viewport') ?? '1280x800')
    .split('x')
    .map(Number);
  return { width, height };
}

function colorScheme(cli: Cli): 'light' | 'dark' {
  return option(cli, 'color-scheme') === 'dark' ? 'dark' : 'light';
}

function record(state: RunState, entry: Record<string, unknown>): void {
  appendFileSync(
    join(evidenceRoot(state.runId), 'actions.log'),
    `${JSON.stringify({ at: new Date().toISOString(), ...entry })}\n`,
  );
}

/** Replaces the IGN base map, so that a run does not depend on the network. */
async function useOfflineBasemap(context: BrowserContext): Promise<void> {
  await context.route('https://data.geopf.fr/**', (route) =>
    route.request().url().endsWith('.json')
      ? route.fulfill({ json: offlineStyle() })
      : route.abort(),
  );
}

interface OpenPage {
  page: Page;
  save: () => Promise<void>;
  close: () => Promise<void>;
}

export async function openPage(state: RunState, cli: Cli): Promise<OpenPage> {
  const storage = join(runDir(state.runId), 'browser-state.json');
  const connection = await connectBrowser(state);
  const context = await connection.newContext({
    viewport: viewport(cli),
    colorScheme: colorScheme(cli),
    locale: 'fr-FR',
    ...(existsSync(storage) ? { storageState: storage } : {}),
  });
  if (state.offlineBasemap === true) {
    await useOfflineBasemap(context);
  }
  await failRequests(context, urls(state).browser, cli);
  const page = await context.newPage();
  const save = async (): Promise<void> => {
    writeFileSync(
      join(runDir(state.runId), 'browser-session.json'),
      JSON.stringify({ url: page.url() }),
    );
    await context.storageState({ path: storage });
  };
  return { page, save, close: () => connection.close() };
}

interface ActionRun {
  state: RunState;
  page: Page;
  cli: Cli;
  feature: string;
  evidenceDir: string;
}

/** Runs one action on an open page and records it in the evidence log. */
export async function runAction(run: ActionRun): Promise<unknown> {
  const { state, page, cli, feature, evidenceDir } = run;
  const action = oneOf(cli.positional[1], BROWSER_ACTIONS, 'browser action');
  const entry = { feature, action, options: Object.fromEntries(cli.options) };
  try {
    const detail = await ACTIONS[action]({
      page,
      cli,
      base: urls(state).browser,
      evidenceDir,
      locate: locatorFor(page, cli),
    });
    record(state, { ...entry, ok: true, url: page.url() });
    return {
      ok: true,
      action,
      url: page.url(),
      ...(detail === undefined || detail === null ? {} : { detail }),
    };
  } catch (error) {
    record(state, { ...entry, ok: false, error: String(error) });
    throw error instanceof UsageError
      ? error
      : new Error(`${action} failed on ${page.url()}: ${String(error)}`);
  }
}

/** One user action in a fresh headless page that reuses the run's cookies and last URL. */
export async function browser(cli: Cli): Promise<void> {
  const state = readCurrentState();
  const feature = option(cli, 'feature') ?? 'misc';
  const evidenceDir = join(evidenceRoot(state.runId), feature);
  mkdirSync(evidenceDir, { recursive: true });
  const { page, save, close } = await openPage(state, cli);
  try {
    const { url } = readSession(state);
    if (cli.positional[1] !== 'goto' && url !== undefined) {
      await page.goto(url);
    }
    const result = await runAction({ state, page, cli, feature, evidenceDir });
    await save();
    out(result);
  } finally {
    await close();
  }
}
