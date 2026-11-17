import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import type { Locator, Page } from 'playwright-core';
import { z } from 'zod';
import { ACTIONS } from './browser-actions.ts';
import { connectBrowser } from './browser-connection.ts';
import { type Cli, UsageError, flag, oneOf, option, out } from './cli.ts';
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

function record(state: RunState, entry: Record<string, unknown>): void {
  appendFileSync(
    join(evidenceRoot(state.runId), 'actions.log'),
    `${JSON.stringify({ at: new Date().toISOString(), ...entry })}\n`,
  );
}

async function openPage(
  state: RunState,
  cli: Cli,
): Promise<{
  page: Page;
  save: () => Promise<void>;
  close: () => Promise<void>;
}> {
  const storage = join(runDir(state.runId), 'browser-state.json');
  const connection = await connectBrowser(state);
  const context = await connection.newContext({
    viewport: viewport(cli),
    locale: 'fr-FR',
    ...(existsSync(storage) ? { storageState: storage } : {}),
  });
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

/** One user action in a fresh headless page that reuses the run's cookies and last URL. */
export async function browser(cli: Cli): Promise<void> {
  const state = readCurrentState();
  const action = oneOf(cli.positional[1], BROWSER_ACTIONS, 'browser action');
  const feature = option(cli, 'feature') ?? 'misc';
  const evidenceDir = join(evidenceRoot(state.runId), feature);
  mkdirSync(evidenceDir, { recursive: true });
  const { page, save, close } = await openPage(state, cli);
  const entry = { feature, action, options: Object.fromEntries(cli.options) };
  try {
    const { url } = readSession(state);
    if (action !== 'goto' && url !== undefined) {
      await page.goto(url);
    }
    const detail = await ACTIONS[action]({
      page,
      cli,
      base: urls(state).browser,
      evidenceDir,
      locate: locatorFor(page, cli),
    });
    await save();
    record(state, { ...entry, ok: true, url: page.url() });
    out({
      ok: true,
      action,
      url: page.url(),
      ...(detail === undefined || detail === null ? {} : { detail }),
    });
  } catch (error) {
    record(state, { ...entry, ok: false, error: String(error) });
    throw error instanceof UsageError
      ? error
      : new Error(`${action} failed on ${page.url()}: ${String(error)}`);
  } finally {
    await close();
  }
}
