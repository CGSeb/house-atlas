import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { BROWSER_ACTIONS, COMMANDS } from './vocabulary.ts';

const SECTIONS = [
  'Sub-features',
  'How to get to it (user POV)',
  'Driving it with verify',
  'Gotchas',
] as const;

const FEATURES_DIR = join(import.meta.dirname, '..', 'features');

export interface FeatureMap {
  readme: string;
  sheets: Record<string, string>;
}

export function section(text: string, name: string): string {
  const start = text.indexOf(`\n## ${name}\n`);
  if (start === -1) {
    return '';
  }
  const rest = text.slice(start + name.length + 5);
  const end = rest.search(/^## /m);
  return end === -1 ? rest : rest.slice(0, end);
}

function checkIndex(map: FeatureMap): string[] {
  const listed = [...map.readme.matchAll(/\]\(\.\/([^)]+\.md)\)/g)].map(
    (match) => match[1] ?? '',
  );
  const files = Object.keys(map.sheets);
  return [
    ...listed
      .filter((file) => !files.includes(file))
      .map((file) => `README lists ${file}, which does not exist`),
    ...files
      .filter((file) => !listed.includes(file))
      .map((file) => `${file} is not listed in the README index`),
    ...(new Set(listed).size === listed.length
      ? []
      : ['README lists a sheet twice']),
  ];
}

function checkCommands(text: string): string[] {
  const commands: readonly string[] = COMMANDS;
  const actions: readonly string[] = BROWSER_ACTIONS;
  const uses = [...text.matchAll(/`verify ([a-z-]+)(?: ([a-z-]+))?/g)];
  if (uses.length === 0) {
    return ['no `verify` command'];
  }
  const journeySteps = [...text.matchAll(/`verify journey [^`]*`/g)].flatMap(
    ([command]) => [...command.matchAll(/'([a-z-]+)[ ']/g)],
  );
  const unknownSteps = journeySteps
    .map(([, action = '']) => action)
    .filter((action) => !actions.includes(action))
    .map((action) => `\`verify journey\` step ${action} is not an action`);
  return [
    ...unknownSteps,
    ...uses.flatMap(([, command = '', action]) => {
      if (!commands.includes(command)) {
        return [`\`verify ${command}\` is not a command of the harness`];
      }
      if (
        command === 'browser' &&
        action !== undefined &&
        !actions.includes(action)
      ) {
        return [`\`verify browser ${action}\` is not an action of the harness`];
      }
      return [];
    }),
  ];
}

function checkSheet(file: string, text: string): string[] {
  const headings = [...text.matchAll(/^## (.+)$/gm)].map((match) =>
    (match[1] ?? '').trim(),
  );
  const driving = section(text, 'Driving it with verify');
  const problems = [
    /^[a-z0-9]+(-[a-z0-9]+)*\.md$/.test(file)
      ? undefined
      : 'file name must be the kebab-case feature id',
    /^# \S/m.test(text) ? undefined : 'missing H1 title',
    JSON.stringify(headings) === JSON.stringify(SECTIONS)
      ? undefined
      : `H2 sections must be exactly ${SECTIONS.join(' / ')} (found ${headings.join(' / ') || 'none'})`,
    /^- `[a-z0-9-]+`/m.test(section(text, 'Sub-features'))
      ? undefined
      : 'Sub-features lists no `id`',
    /^- /m.test(section(text, 'How to get to it (user POV)'))
      ? undefined
      : 'How to get to it lists no entry point',
    /^Preconditions:/m.test(driving)
      ? undefined
      : 'Driving it has no `Preconditions:`',
    /^States to exercise:/m.test(driving)
      ? undefined
      : 'Driving it has no `States to exercise:`',
  ];
  return [
    ...problems.filter((problem) => problem !== undefined),
    ...checkCommands(text),
  ].map((problem) => `${file}: ${problem}`);
}

function checkSubFeatureIds(map: FeatureMap): string[] {
  const seen = new Map<string, string>();
  const problems: string[] = [];
  for (const [file, text] of Object.entries(map.sheets)) {
    for (const [, id = ''] of section(text, 'Sub-features').matchAll(
      /^- `([a-z0-9-]+)`/gm,
    )) {
      const other = seen.get(id);
      if (other !== undefined) {
        problems.push(`${file}: sub-feature \`${id}\` is also in ${other}`);
      }
      seen.set(id, file);
    }
  }
  return problems;
}

/** Problems in the feature map: index, sheet contract, unique ids, and only commands the harness has. */
export function checkMap(map: FeatureMap): string[] {
  return [
    ...checkIndex(map),
    ...Object.entries(map.sheets).flatMap(([file, text]) =>
      checkSheet(file, text),
    ),
    ...checkSubFeatureIds(map),
  ];
}

export function loadMap(dir = FEATURES_DIR): FeatureMap {
  const files = readdirSync(dir).filter(
    (file) => file.endsWith('.md') && file !== 'README.md',
  );
  return {
    readme: readFileSync(join(dir, 'README.md'), 'utf8'),
    sheets: Object.fromEntries(
      files.map((file) => [file, readFileSync(join(dir, file), 'utf8')]),
    ),
  };
}

if (import.meta.main) {
  const map = loadMap();
  const problems = checkMap(map);
  for (const problem of problems) {
    process.stderr.write(`error: ${problem}\n`);
  }
  process.stdout.write(
    problems.length === 0
      ? `feature map OK: ${Object.keys(map.sheets).length} sheets\n`
      : '',
  );
  process.exitCode = problems.length === 0 ? 0 : 1;
}
