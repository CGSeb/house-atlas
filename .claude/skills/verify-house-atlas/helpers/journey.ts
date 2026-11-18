import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { openPage, runAction } from './browser.ts';
import { type Cli, UsageError, out, parseArgs, requireOption } from './cli.ts';
import { evidenceRoot, readCurrentState } from './state.ts';

/** Splits `expect-text --text "Deux mots"` into words. */
export function parseStep(step: string): string[] {
  return [...step.matchAll(/"([^"]*)"|(\S+)/g)].map(
    ([, quoted, word]) => quoted ?? word ?? '',
  );
}

/** Runs several actions in one page, for what only lives in the page: the map, an open panel. */
export async function journey(cli: Cli): Promise<void> {
  const state = readCurrentState();
  const feature = requireOption(cli, 'feature');
  const steps = cli.positional.slice(1);
  if (steps.length === 0) {
    throw new UsageError(
      "give the steps: verify journey --feature x 'goto --url /' …",
    );
  }
  const evidenceDir = join(evidenceRoot(state.runId), feature);
  mkdirSync(evidenceDir, { recursive: true });
  const { page, save, close } = await openPage(state, cli);
  try {
    const results: unknown[] = [];
    for (const step of steps) {
      const stepCli = parseArgs(['browser', ...parseStep(step)]);
      results.push(
        await runAction({ state, page, cli: stepCli, feature, evidenceDir }),
      );
    }
    await save();
    out({ ok: true, url: page.url(), steps: results });
  } finally {
    await close();
  }
}
