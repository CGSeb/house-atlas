import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadMap, section } from './check-map.ts';
import { type Cli, UsageError, flag, out } from './cli.ts';
import { isAlive } from './processes.ts';
import { withReplayLock } from './replay-lock.ts';
import { ROOT, findCurrentState } from './state.ts';

const OUTPUT_TAIL = 1500;
const REPORT = join(ROOT, '.verify', 'replay-report.json');

interface FeatureReplay {
  feature: string;
  passed: boolean;
  commands: number;
  failed?: { command: string; output: string };
}

/** Splits a command as a shell would: quotes group words and are removed. */
export function splitCommand(command: string): string[] {
  return [...command.matchAll(/'([^']*)'|"([^"]*)"|(\S+)/g)].map(
    ([, single, double, word]) => single ?? double ?? word ?? '',
  );
}

const verifyCommands = (text: string): string[] =>
  [...text.matchAll(/`verify ([^`]+)`/g)].map(([, command = '']) => command);

/** The commands of the sheet's recipes, in order. */
export function sheetCommands(sheet: string): string[] {
  const recipes = section(sheet, 'Driving it with verify')
    .split('\n')
    .filter((line) => line.startsWith('- **'));
  return recipes.flatMap(verifyCommands);
}

/** The launch options the sheet asks for in its preconditions. */
export function launchArguments(sheet: string): string[] {
  const driving = section(sheet, 'Driving it with verify');
  const preconditions = driving.split('States to exercise:')[0] ?? '';
  const launch = verifyCommands(preconditions).find((command) =>
    command.startsWith('launch'),
  );
  return splitCommand(launch ?? 'launch');
}

function runVerify(args: string[]): { ok: boolean; output: string } {
  const result = spawnSync(
    process.execPath,
    [join(import.meta.dirname, 'verify.ts'), ...args],
    { cwd: ROOT, encoding: 'utf8' },
  );
  const output = `${result.stdout}${result.stderr}`;
  return { ok: result.status === 0, output: output.slice(-OUTPUT_TAIL) };
}

function runSteps(steps: string[][]): Pick<FeatureReplay, 'passed' | 'failed'> {
  for (const step of steps) {
    const { ok, output } = runVerify(step);
    if (!ok) {
      return { passed: false, failed: { command: step.join(' '), output } };
    }
  }
  return { passed: true };
}

function replayFeature(
  feature: string,
  sheet: string,
  extraLaunch: string[],
): FeatureReplay {
  const commands = sheetCommands(sheet).map(splitCommand);
  const launch = [...launchArguments(sheet), ...extraLaunch];
  const result = runSteps([launch, ['doctor'], ...commands]);
  runVerify(['teardown']);
  return { feature, commands: commands.length, ...result };
}

function selectSheets(
  sheets: Record<string, string>,
  requested: string[],
): [string, string][] {
  const all = Object.entries(sheets).map(([file, text]): [string, string] => [
    file.replace(/\.md$/, ''),
    text,
  ]);
  const unknown = requested.find(
    (feature) => !all.some(([name]) => name === feature),
  );
  if (unknown !== undefined) {
    throw new UsageError(`no feature sheet named ${unknown}`);
  }
  return requested.length === 0
    ? all
    : all.filter(([name]) => requested.includes(name));
}

/** Replays feature sheets, each on its own fresh run. */
export function replay(cli: Cli): void {
  const current = findCurrentState();
  if (
    current !== undefined &&
    (isAlive(current.apiPid) || isAlive(current.webPid))
  ) {
    throw new UsageError(
      `run ${current.runId} is still up: run \`pnpm verify teardown\` first`,
    );
  }
  const extra = flag(cli, 'offline-basemap') ? ['--offline-basemap'] : [];
  const requested = cli.positional.slice(1);
  const sheets = selectSheets(loadMap().sheets, requested);
  const replayAll = () =>
    sheets.map(([feature, sheet]) => replayFeature(feature, sheet, extra));
  const features =
    requested.length === 0 ? withReplayLock(replayAll) : replayAll();
  const report = { passed: features.every(({ passed }) => passed), features };
  mkdirSync(join(ROOT, '.verify'), { recursive: true });
  writeFileSync(REPORT, `${JSON.stringify(report, null, 2)}\n`);
  out(report);
  process.exitCode = report.passed ? 0 : 1;
}
