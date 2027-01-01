import type { NearbyServices, NearbyStop } from '@house-atlas/shared';

export const none = { nearest: null, withinOneKm: 0 };

const unnamed = (distance: number, withinOneKm = 0) => ({
  nearest: { distance, name: null, sector: null },
  withinOneKm,
});

export const aerostiers: NearbyStop = {
  id: 'stop_area:SA_13',
  name: 'Aérostiers',
  distance: 210,
  lines: [{ mode: 'bus', name: '51' }],
};

export const gramont: NearbyStop = {
  id: 'stop_area:SA_1068',
  name: 'Balma-Gramont',
  distance: 1404,
  lines: [
    { mode: 'metro', name: 'A' },
    { mode: 'bus', name: '20' },
  ],
};

export const services: NearbyServices = {
  amenities: {
    nursery: unnamed(300, 2),
    nurserySchool: none,
    elementarySchool: none,
    middleSchool: {
      nearest: {
        distance: 1100,
        name: 'Collège Jean Rostand',
        sector: 'public',
      },
      withinOneKm: 0,
    },
    highSchool: none,
    generalPractitioner: none,
    pharmacy: none,
    emergency: none,
    bakery: unnamed(450, 3),
    grocery: none,
    postOffice: none,
    trainStation: {
      nearest: { distance: 4300, name: 'Montrabé', sector: null },
      withinOneKm: 0,
    },
  },
  stop: aerostiers,
  station: aerostiers,
};

export const nothingNearby: NearbyServices = {
  amenities: {
    nursery: none,
    nurserySchool: none,
    elementarySchool: none,
    middleSchool: none,
    highSchool: none,
    generalPractitioner: none,
    pharmacy: none,
    emergency: none,
    bakery: none,
    grocery: none,
    postOffice: none,
    trainStation: none,
  },
  stop: null,
  station: null,
};
