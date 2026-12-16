import type { NearbyStop } from '@house-atlas/shared';
import { describe, expect, it } from 'vitest';
import {
  amenityDetail,
  amenityMissing,
  distanceLabel,
  isFar,
  railLines,
} from './nearby-services-format';

const unnamed = (distance: number, withinOneKm = 0) => ({
  nearest: { distance, name: null, sector: null },
  withinOneKm,
});
const none = { nearest: null, withinOneKm: 0 };

const gramont: NearbyStop = {
  id: 'stop_area:SA_1068',
  name: 'Balma-Gramont',
  distance: 1404,
  lines: [
    { mode: 'metro', name: 'A' },
    { mode: 'bus', name: '20' },
  ],
};

describe('distanceLabel', () => {
  it('writes a distance under 1 km in meters, rounded to ten', () => {
    expect(distanceLabel(447)).toBe('450 m');
    expect(distanceLabel(4)).toBe('0 m');
    expect(distanceLabel(997)).toBe('1\u202f000 m');
  });

  it('writes a distance from 1 km in kilometers, with one decimal', () => {
    expect(distanceLabel(1820)).toBe('1,8 km');
    expect(distanceLabel(1000)).toBe('1,0 km');
  });
});

describe('isFar', () => {
  it('sets apart a distance of more than 1 km', () => {
    expect(isFar(1000)).toBe(false);
    expect(isFar(1001)).toBe(true);
  });
});

describe('amenityDetail', () => {
  it('gives how many lie under 1 km, and nothing for an unnamed service alone', () => {
    expect(amenityDetail(unnamed(452, 3))).toBe('3 à moins de 1 km');
    expect(amenityDetail(unnamed(1820))).toBeUndefined();
    expect(amenityDetail(none)).toBeUndefined();
  });

  it('names a school with its sector', () => {
    const school = (
      sector: 'public' | 'privateUnderContract' | 'privateOutsideContract',
    ) => ({
      nearest: { distance: 1100, name: 'Collège Jean Rostand', sector },
      withinOneKm: 0,
    });
    expect(amenityDetail(school('public'))).toBe(
      'Collège Jean Rostand (public)',
    );
    expect(amenityDetail(school('privateUnderContract'))).toBe(
      'Collège Jean Rostand (privé sous contrat)',
    );
    expect(amenityDetail(school('privateOutsideContract'))).toBe(
      'Collège Jean Rostand (privé hors contrat)',
    );
    expect(
      amenityDetail({
        nearest: {
          distance: 450,
          name: 'École Marie Laurencin',
          sector: 'public',
        },
        withinOneKm: 2,
      }),
    ).toBe('École Marie Laurencin (public) · 2 à moins de 1 km');
    expect(
      amenityDetail({
        nearest: { distance: 3400, name: 'Montrabé', sector: null },
        withinOneKm: 0,
      }),
    ).toBe('Montrabé');
  });
});

describe('amenityMissing', () => {
  it('says a service is missing in its own words', () => {
    expect(
      (
        [
          'nursery',
          'nurserySchool',
          'elementarySchool',
          'middleSchool',
          'highSchool',
          'generalPractitioner',
          'pharmacy',
          'emergency',
          'bakery',
          'grocery',
          'postOffice',
        ] as const
      ).map(amenityMissing),
    ).toEqual([
      'Aucune crèche à moins de 5 km',
      'Aucune école maternelle à moins de 5 km',
      'Aucune école élémentaire à moins de 5 km',
      'Aucun collège à moins de 5 km',
      'Aucun lycée à moins de 5 km',
      'Aucun médecin généraliste à moins de 5 km',
      'Aucune pharmacie à moins de 5 km',
      'Aucun service d’urgences à moins de 5 km',
      'Aucune boulangerie à moins de 5 km',
      'Aucun commerce alimentaire à moins de 5 km',
      'Aucun bureau de poste à moins de 5 km',
    ]);
  });
});

describe('railLines', () => {
  it('keeps only the metro and tram lines of a station', () => {
    expect(railLines(gramont)).toEqual([{ mode: 'metro', name: 'A' }]);
  });
});
