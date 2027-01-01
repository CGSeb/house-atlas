import type { NearbyStop } from '@house-atlas/shared';
import { describe, expect, it } from 'vitest';
import {
  amenityMissing,
  countSentence,
  distanceLabel,
  railLines,
  sectorSentence,
} from './nearby-services-format';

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

describe('countSentence', () => {
  it('says how many services lie under 1 km, in the plural of each kind', () => {
    expect(countSentence('pharmacy', 3)).toBe('3 pharmacies à moins de 1 km.');
    expect(countSentence('pharmacy', 1)).toBe('1 pharmacie à moins de 1 km.');
    expect(countSentence('middleSchool', 0)).toBe(
      'Aucun collège à moins de 1 km.',
    );
    expect(countSentence('emergency', 2)).toBe(
      '2 services d’urgences à moins de 1 km.',
    );
    expect(countSentence('postOffice', 5)).toBe(
      '5 bureaux de poste à moins de 1 km.',
    );
  });
});

describe('sectorSentence', () => {
  it('names a school sector, and says nothing when it is unknown', () => {
    expect(sectorSentence('public')).toBe('Public.');
    expect(sectorSentence('privateUnderContract')).toBe('Privé sous contrat.');
    expect(sectorSentence('privateOutsideContract')).toBe(
      'Privé hors contrat.',
    );
    expect(sectorSentence(null)).toBeNull();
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
