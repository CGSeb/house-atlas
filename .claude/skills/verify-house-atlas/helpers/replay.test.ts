import { describe, expect, it } from 'vitest';
import { loadMap } from './check-map.ts';
import { launchArguments, sheetCommands, splitCommand } from './replay.ts';

const SHEET = `# Search

## Driving it with verify

Preconditions:

- \`verify launch --dataset pilot\`.

States to exercise:

- Loaded.

- **Open.** Run \`verify browser goto --url /\`, then \`verify db "SELECT 'a'"\`.

## Gotchas

- Never run \`verify stop --service api\` here.
`;

describe('splitCommand', () => {
  it('groups quoted words and removes the quotes', () => {
    expect(
      splitCommand(`journey 'click --name "Zoom in"' "SELECT 'a'" --x y`),
    ).toEqual(['journey', 'click --name "Zoom in"', "SELECT 'a'", '--x', 'y']);
  });
});

describe('sheetCommands', () => {
  it('reads only the recipes, in order', () => {
    expect(sheetCommands(SHEET)).toEqual([
      'browser goto --url /',
      `db "SELECT 'a'"`,
    ]);
  });
});

describe('launchArguments', () => {
  it('reads the launch of the preconditions', () => {
    expect(launchArguments(SHEET)).toEqual(['launch', '--dataset', 'pilot']);
  });

  it('defaults to a plain launch', () => {
    expect(launchArguments('# Empty\n')).toEqual(['launch']);
  });
});

describe('repository sheets', () => {
  it('all have commands to replay', () => {
    const empty = Object.entries(loadMap().sheets)
      .filter(([, sheet]) => sheetCommands(sheet).length === 0)
      .map(([file]) => file);
    expect(empty).toEqual([]);
  });
});
