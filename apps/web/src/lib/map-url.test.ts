import { describe, expect, it } from 'vitest';
import { legacyMapUrl } from './map-url';

describe('legacyMapUrl', () => {
  it.each([
    ['', '#18/43.614343/1.495622', '/carte#18/43.614343/1.495622'],
    ['', '#13/43.5265/1.458/30/45', '/carte#13/43.5265/1.458/30/45'],
    ['', '#5/-12.5/-1', '/carte#5/-12.5/-1'],
    [
      '?quartier=310440103',
      '#13/43.6123/1.4948',
      '/carte?quartier=310440103#13/43.6123/1.4948',
    ],
    ['?quartier=314110000', '', '/carte?quartier=314110000'],
    ['?commune=31044', '#11/43.6/1.5', '/carte?commune=31044#11/43.6/1.5'],
    ['?dpe=A,B', '', '/carte?dpe=A,B'],
    ['?periode=avant-1949&utm=x', '', '/carte?periode=avant-1949&utm=x'],
    ['?dpe=', '', '/carte?dpe='],
  ])('sends %s%s to the map at %s', (search, hash, expected) => {
    expect(legacyMapUrl({ search, hash })).toBe(expected);
  });

  it.each([
    ['', ''],
    ['', '#'],
    ['', '#contenu'],
    ['', '#18/43.6'],
    ['', '#18/abc/1.49'],
    ['?utm=x', ''],
    ['?Quartier=310440103', ''],
  ])('keeps %s%s on the home page', (search, hash) => {
    expect(legacyMapUrl({ search, hash })).toBeNull();
  });
});
