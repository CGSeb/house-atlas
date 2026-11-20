import type { NearbyStop } from '@house-atlas/shared';
import { describe, expect, it } from 'vitest';
import {
  amenityLine,
  distanceLabel,
  linesLabel,
  stationLine,
  stopLine,
  trainStationLine,
} from './nearby-services-format';

const unnamed = (distance: number, withinOneKm = 0) => ({
  nearest: { distance, name: null, sector: null },
  withinOneKm,
});
const none = { nearest: null, withinOneKm: 0 };

const aerostiers: NearbyStop = {
  id: 'stop_area:SA_13',
  name: 'Aérostiers',
  distance: 212,
  lines: ['51', '72', '83', '84'].map((name) => ({ mode: 'bus', name })),
};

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

describe('amenityLine', () => {
  it('gives the nearest and how many lie under 1 km, agreed with the service', () => {
    expect(amenityLine('bakery', unnamed(452, 3))).toBe(
      'la plus proche à 450 m, 3 à moins de 1 km',
    );
    expect(amenityLine('generalPractitioner', unnamed(300, 1))).toBe(
      'le plus proche à 300 m, 1 à moins de 1 km',
    );
  });

  it('gives only the nearest when none lies under 1 km', () => {
    expect(amenityLine('grocery', unnamed(1820))).toBe(
      'le plus proche à 1,8 km',
    );
  });

  it('names a school with its sector', () => {
    const school = (
      sector: 'public' | 'privateUnderContract' | 'privateOutsideContract',
    ) => ({
      nearest: { distance: 1100, name: 'Collège Jean Rostand', sector },
      withinOneKm: 0,
    });
    expect(amenityLine('middleSchool', school('public'))).toBe(
      'Collège Jean Rostand (public), à 1,1 km',
    );
    expect(amenityLine('middleSchool', school('privateUnderContract'))).toBe(
      'Collège Jean Rostand (privé sous contrat), à 1,1 km',
    );
    expect(amenityLine('middleSchool', school('privateOutsideContract'))).toBe(
      'Collège Jean Rostand (privé hors contrat), à 1,1 km',
    );
    expect(
      amenityLine('elementarySchool', {
        nearest: {
          distance: 450,
          name: 'École Marie Laurencin',
          sector: 'public',
        },
        withinOneKm: 2,
      }),
    ).toBe('École Marie Laurencin (public), à 450 m, 2 à moins de 1 km');
  });

  it('says a service is missing in its own words', () => {
    expect(amenityLine('nursery', none)).toBe('Aucune crèche à moins de 5 km');
    expect(amenityLine('nurserySchool', none)).toBe(
      'Aucune école maternelle à moins de 5 km',
    );
    expect(amenityLine('elementarySchool', none)).toBe(
      'Aucune école élémentaire à moins de 5 km',
    );
    expect(amenityLine('middleSchool', none)).toBe(
      'Aucun collège à moins de 5 km',
    );
    expect(amenityLine('highSchool', none)).toBe('Aucun lycée à moins de 5 km');
    expect(amenityLine('generalPractitioner', none)).toBe(
      'Aucun médecin généraliste à moins de 5 km',
    );
    expect(amenityLine('pharmacy', none)).toBe(
      'Aucune pharmacie à moins de 5 km',
    );
    expect(amenityLine('emergency', none)).toBe(
      'Aucun service d’urgences à moins de 5 km',
    );
    expect(amenityLine('bakery', none)).toBe(
      'Aucune boulangerie à moins de 5 km',
    );
    expect(amenityLine('grocery', none)).toBe(
      'Aucun commerce alimentaire à moins de 5 km',
    );
    expect(amenityLine('postOffice', none)).toBe(
      'Aucun bureau de poste à moins de 5 km',
    );
  });
});

describe('linesLabel', () => {
  it('names each mode once, before its lines', () => {
    expect(
      linesLabel([
        { mode: 'metro', name: 'A' },
        { mode: 'tram', name: 'T1' },
        { mode: 'cableCar', name: 'TELEO' },
        { mode: 'bus', name: '51' },
        { mode: 'bus', name: '72' },
      ]),
    ).toBe('métro A, tram T1, téléphérique TELEO, bus 51, 72');
  });
});

describe('transit lines', () => {
  it('gives the nearest stop with its lines', () => {
    expect(stopLine(aerostiers)).toBe(
      'Arrêt Aérostiers, à 210 m : bus 51, 72, 83, 84',
    );
    expect(stopLine(null)).toBe('Aucun arrêt Tisséo à moins de 5 km');
  });

  it('gives the nearest metro or tram station with its metro and tram lines only', () => {
    expect(stationLine(gramont, aerostiers)).toBe(
      'Station Balma-Gramont, à 1,4 km : métro A',
    );
    expect(stationLine(null, aerostiers)).toBe(
      'Aucune station de métro ou de tram à moins de 5 km',
    );
  });

  it('leaves the station out when it is the nearest stop', () => {
    expect(stationLine(gramont, gramont)).toBeNull();
  });

  it('gives the nearest train station', () => {
    expect(
      trainStationLine({
        nearest: { distance: 4310, name: 'Montrabé', sector: null },
        withinOneKm: 0,
      }),
    ).toBe('Gare Montrabé, à 4,3 km');
    expect(trainStationLine(none)).toBe('Aucune gare à moins de 5 km');
    expect(
      trainStationLine({
        nearest: { distance: 2000, name: null, sector: null },
        withinOneKm: 0,
      }),
    ).toBe('Gare à 2,0 km');
  });
});
