import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  SPECS,
  checkStructure,
  type StructureSpec,
} from './check-structure.ts';

const API: StructureSpec = {
  root: 'src',
  rootFiles: ['main.ts', 'app.module.ts'],
  infrastructureFolders: ['db'],
  otherFoldersAreFeatureModules: true,
};

const WEB: StructureSpec = {
  root: 'src',
  rootFiles: [],
  infrastructureFolders: ['app', 'components', 'lib'],
  otherFoldersAreFeatureModules: false,
};

describe('checkStructure', () => {
  let root: string;

  const touch = (path: string): void => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), '');
  };

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'structure-'));
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it('accepts feature folders with their module and declared infrastructure', () => {
    touch('src/main.ts');
    touch('src/app.module.ts');
    touch('src/db/schema.ts');
    touch('src/dwellings/dwellings.module.ts');
    touch('src/dwellings/dto/create-dwelling.dto.ts');

    expect(checkStructure(root, API)).toEqual([]);
  });

  it('rejects folders organised by layer, which have no module', () => {
    touch('src/controllers/dwellings.controller.ts');
    touch('src/utils/format.ts');

    const problems = checkStructure(root, API);

    expect(problems).toHaveLength(2);
    expect(problems.join('\n')).toMatch(
      /src\/controllers\/: a feature folder holds its Nest module controllers\.module\.ts/,
    );
    expect(problems.join('\n')).toMatch(/src\/utils\/: a feature folder/);
  });

  it('rejects loose files at the root of the API', () => {
    touch('src/helpers.ts');

    expect(checkStructure(root, API)).toEqual([
      'src/helpers.ts: move it into a folder (allowed at the root: main.ts, app.module.ts)',
    ]);
  });

  it('only allows the declared folders in the front', () => {
    touch('src/app/page.tsx');
    touch('src/components/button.tsx');
    touch('src/features/map/map.tsx');
    touch('src/utils.ts');

    expect(checkStructure(root, WEB).sort()).toEqual([
      'src/features/: only app, components, lib are allowed in src',
      'src/utils.ts: move it into a folder (allowed at the root: nothing)',
    ]);
  });

  it('passes on the repository itself', () => {
    const repositoryRoot = join(import.meta.dirname, '..');

    expect(
      SPECS.flatMap((spec) => checkStructure(repositoryRoot, spec)),
    ).toEqual([]);
  });
});
