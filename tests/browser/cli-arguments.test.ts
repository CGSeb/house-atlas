import { describe, expect, it } from 'vitest';
import { playwrightArguments } from './cli-arguments.ts';

describe('playwrightArguments', () => {
  it('passes the arguments to Playwright as they are', () => {
    expect(playwrightArguments(['-g', 'Carte dessinée'])).toEqual([
      '-g',
      'Carte dessinée',
    ]);
  });

  it('drops the separator pnpm may keep in front of them', () => {
    expect(playwrightArguments(['--', '-g', 'Filtre'])).toEqual([
      '-g',
      'Filtre',
    ]);
  });

  it('runs the whole suite without arguments', () => {
    expect(playwrightArguments([])).toEqual([]);
  });
});
