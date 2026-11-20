import { describe, expect, it } from 'vitest';
import { failingPattern } from './failing-requests.ts';

describe('failingPattern', () => {
  it('fails a path of the launched front', () => {
    expect(failingPattern('http://host:3000', '/neighbourhoods/*/prices')).toBe(
      'http://host:3000/neighbourhoods/*/prices',
    );
  });

  it('refuses another site', () => {
    expect(() =>
      failingPattern('http://host:3000', 'https://example.com/x'),
    ).toThrow('takes a path of the front');
    expect(() => failingPattern('http://host:3000', '//example.com')).toThrow(
      'takes a path of the front',
    );
  });
});
