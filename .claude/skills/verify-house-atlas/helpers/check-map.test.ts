import { describe, expect, it } from 'vitest';
import { type FeatureMap, checkMap, loadMap } from './check-map.ts';

const SHEET = `# Search

Search finds things.

## Sub-features

- \`search-match\` returns matches.

## How to get to it (user POV)

- Open the home page.

## Driving it with verify

Preconditions:

- Baseline.

States to exercise:

- Results.

- **Match.** Run \`verify browser goto --url /\`. The page shows results.

## Gotchas

- None.
`;

function mapWith(sheets: Record<string, string>, readme?: string): FeatureMap {
  const index = Object.keys(sheets)
    .map((file) => `- [x](./${file})`)
    .join('\n');
  return { readme: readme ?? index, sheets };
}

describe('checkMap', () => {
  it('accepts a sheet that follows the contract', () => {
    expect(checkMap(mapWith({ 'search.md': SHEET }))).toEqual([]);
  });

  it('keeps the README index and the sheets in step', () => {
    const problems = checkMap(
      mapWith({ 'search.md': SHEET }, '- [x](./missing.md)'),
    );

    expect(problems).toEqual([
      'README lists missing.md, which does not exist',
      'search.md is not listed in the README index',
    ]);
  });

  it('rejects commands and browser actions the harness does not have', () => {
    const sheet = SHEET.replace(
      'verify browser goto',
      'verify browser hover',
    ).replace('## Gotchas', 'Run `verify reset`.\n\n## Gotchas');

    expect(checkMap(mapWith({ 'search.md': sheet }))).toEqual([
      'search.md: `verify browser hover` is not an action of the harness',
      'search.md: `verify reset` is not a command of the harness',
    ]);
  });

  it('rejects an unknown step in a journey', () => {
    const sheet = SHEET.replace(
      '## Gotchas',
      "Run `verify journey --feature search 'goto --url /' 'hover --x 1'`.\n\n## Gotchas",
    );

    expect(checkMap(mapWith({ 'search.md': sheet }))).toEqual([
      'search.md: `verify journey` step hover is not an action',
    ]);
  });

  it('requires the four sections, the preconditions and the states', () => {
    const sheet = SHEET.replace('## Gotchas\n\n- None.\n', '').replace(
      'States to exercise:',
      'States:',
    );

    const problems = checkMap(mapWith({ 'search.md': sheet }));

    expect(problems.join('\n')).toMatch(/H2 sections must be exactly/);
    expect(problems.join('\n')).toMatch(/no `States to exercise:`/);
  });

  it('rejects a sub-feature id used by two sheets', () => {
    expect(
      checkMap(mapWith({ 'search.md': SHEET, 'search-again.md': SHEET })),
    ).toContain(
      'search-again.md: sub-feature `search-match` is also in search.md',
    );
  });

  it('passes on the repository map', () => {
    expect(checkMap(loadMap())).toEqual([]);
  });
});
