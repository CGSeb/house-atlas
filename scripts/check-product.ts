import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const SPEC_SECTIONS = [
  'Objectif utilisateur',
  "Critères d'acceptation",
  'Données',
  'Preuve attendue',
  'Hors périmètre',
];
const STATUSES = ['prêt', 'bloqué', 'idée', 'fait'];

const SALE_SOURCE_FOLDERS = ['apps/web/src', 'apps/api/src'];
const SALE_ALLOWED = [
  /^apps\/api\/src\/db\/schema\.ts$/,
  /^apps\/api\/src\/neighbourhood-prices\//,
];

export interface SpecFile {
  file: string;
  text: string;
}

export function specField(text: string, name: string): string | undefined {
  return new RegExp(`^${name} : (.+)$`, 'm').exec(text)?.[1]?.trim();
}

function checkSpec({ file, text }: SpecFile, ids: string[]): string[] {
  const id = /^(\d{3})-[a-z0-9-]+\.md$/.exec(file)?.[1];
  const headings = [...text.matchAll(/^## (.+)$/gm)].map(([, name]) => name);
  const dependencies = specField(text, 'Dépend de') ?? '';
  const unknown = dependencies
    .split(',')
    .map((value) => value.trim())
    .filter((value) => value !== 'rien' && !ids.includes(value));
  return [
    id === undefined ? 'the file name must be NNN-short-name.md' : undefined,
    id !== undefined && text.startsWith(`# ${id} · `)
      ? undefined
      : 'the title must be `# NNN · Name`',
    STATUSES.includes(specField(text, 'Statut') ?? '')
      ? undefined
      : `\`Statut :\` must be one of ${STATUSES.join(', ')}`,
    specField(text, 'Dépend de') === undefined
      ? '`Dépend de :` is missing'
      : undefined,
    ...unknown.map((value) => `it depends on unknown spec ${value}`),
    JSON.stringify(headings) === JSON.stringify(SPEC_SECTIONS)
      ? undefined
      : `its sections must be: ${SPEC_SECTIONS.join(' / ')}`,
    /^- \[[ x]\] /m.test(text) ? undefined : 'it has no acceptance checkbox',
  ]
    .filter((problem) => problem !== undefined)
    .map((problem) => `${file}: ${problem}`);
}

/** Problems in the specs: format, known status and existing dependencies. */
export function checkSpecs(specs: readonly SpecFile[]): string[] {
  const ids = specs.map(({ file }) => file.slice(0, 3));
  return specs.flatMap((spec) => checkSpec(spec, ids));
}

function sourceFiles(root: string, folder: string): string[] {
  const directory = join(root, folder);
  if (!existsSync(directory)) {
    return [];
  }
  return readdirSync(directory, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(root, join(entry.parentPath, entry.name)));
}

/** Individual sales may only be read where they are aggregated (LPF art. R112 A-3). */
export function checkSaleUsage(root: string): string[] {
  return SALE_SOURCE_FOLDERS.flatMap((folder) => sourceFiles(root, folder))
    .filter((file) => !SALE_ALLOWED.some((allowed) => allowed.test(file)))
    .filter((file) =>
      /property_?sale/i.test(readFileSync(join(root, file), 'utf8')),
    )
    .map(
      (file) =>
        `${file}: individual DVF sales are only read in apps/api/src/neighbourhood-prices, as aggregates`,
    );
}

export function readSpecs(root: string): SpecFile[] {
  const directory = join(root, 'docs', 'product', 'specs');
  return readdirSync(directory)
    .sort()
    .map((file) => ({
      file,
      text: readFileSync(join(directory, file), 'utf8'),
    }));
}

if (import.meta.main) {
  const root = join(import.meta.dirname, '..');
  const problems = [...checkSpecs(readSpecs(root)), ...checkSaleUsage(root)];
  if (problems.length > 0) {
    process.stderr.write(
      `Product rules:\n${problems.map((problem) => `  - ${problem}`).join('\n')}\n`,
    );
    process.exit(1);
  }
}
