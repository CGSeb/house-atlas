import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const SALE_SOURCE_FOLDERS = ['apps/web/src', 'apps/api/src'];
const SALE_ALLOWED = [
  /^apps\/api\/src\/db\/schema\.ts$/,
  /^apps\/api\/src\/neighbourhood-prices\//,
];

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

if (import.meta.main) {
  const problems = checkSaleUsage(join(import.meta.dirname, '..'));
  if (problems.length > 0) {
    process.stderr.write(
      `Product rules:\n${problems.map((problem) => `  - ${problem}`).join('\n')}\n`,
    );
    process.exit(1);
  }
}
