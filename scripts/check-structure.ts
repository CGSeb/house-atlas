import { existsSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

export interface StructureSpec {
  /** Source folder checked, relative to the repository root. */
  root: string;
  /** Files allowed directly in the root folder. */
  rootFiles: readonly string[];
  /** Folders allowed directly in the root folder without further checks. */
  infrastructureFolders: readonly string[];
  /** When true, any other folder is a Nest feature and must hold `<name>.module.ts`. */
  otherFoldersAreFeatureModules: boolean;
}

export const SPECS: readonly StructureSpec[] = [
  {
    root: 'apps/api/src',
    rootFiles: ['main.ts', 'app.module.ts'],
    infrastructureFolders: ['config', 'db'],
    otherFoldersAreFeatureModules: true,
  },
  {
    root: 'apps/web/src',
    rootFiles: [],
    infrastructureFolders: ['app', 'components', 'lib', 'pages'],
    otherFoldersAreFeatureModules: false,
  },
];

function checkFolder(
  repositoryRoot: string,
  spec: StructureSpec,
  name: string,
): string | undefined {
  const folder = join(repositoryRoot, spec.root, name);
  if (spec.infrastructureFolders.includes(name)) {
    return undefined;
  }
  if (!spec.otherFoldersAreFeatureModules) {
    return `${relative(repositoryRoot, folder)}/: only ${spec.infrastructureFolders.join(', ')} are allowed in ${spec.root}`;
  }
  if (!existsSync(join(folder, `${name}.module.ts`))) {
    return `${relative(repositoryRoot, folder)}/: a feature folder holds its Nest module ${name}.module.ts (or add the folder to infrastructureFolders)`;
  }
  return undefined;
}

export function checkStructure(
  repositoryRoot: string,
  spec: StructureSpec,
): string[] {
  const problems: string[] = [];
  const entries = readdirSync(join(repositoryRoot, spec.root), {
    withFileTypes: true,
  });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      const problem = checkFolder(repositoryRoot, spec, entry.name);
      if (problem !== undefined) {
        problems.push(problem);
      }
    } else if (!spec.rootFiles.includes(entry.name)) {
      problems.push(
        `${spec.root}/${entry.name}: move it into a folder (allowed at the root: ${spec.rootFiles.join(', ') || 'nothing'})`,
      );
    }
  }
  return problems;
}

if (import.meta.main) {
  const repositoryRoot = join(import.meta.dirname, '..');
  const problems = SPECS.flatMap((spec) =>
    checkStructure(repositoryRoot, spec),
  );
  if (problems.length > 0) {
    process.stderr.write(
      `Project structure:\n${problems.map((problem) => `  - ${problem}`).join('\n')}\n`,
    );
    process.exit(1);
  }
}
