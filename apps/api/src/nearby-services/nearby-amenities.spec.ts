import { type AmenityCandidate, nearbyAmenities } from './nearby-amenities.js';

const bakery = (distance: number): AmenityCandidate => ({
  service: 'bakery',
  name: null,
  sector: null,
  distance,
});

describe('nearbyAmenities', () => {
  it('gives the nearest of each service and how many lie under 1 km', () => {
    const amenities = nearbyAmenities([
      bakery(820),
      bakery(450),
      bakery(999.9),
      bakery(1000),
    ]);

    expect(amenities.bakery).toEqual({
      nearest: { distance: 450, name: null, sector: null },
      withinOneKm: 3,
    });
  });

  it('gives every service, without a nearest one when none lies under 5 km', () => {
    const amenities = nearbyAmenities([bakery(5000)]);

    expect(Object.keys(amenities)).toHaveLength(12);
    expect(amenities.bakery).toEqual({ nearest: null, withinOneKm: 0 });
    expect(amenities.emergency).toEqual({ nearest: null, withinOneKm: 0 });
  });

  it('names a school with its sector, and counts an out-of-contract one like the others', () => {
    const amenities = nearbyAmenities([
      {
        service: 'middleSchool',
        name: 'Collège Saint-Joseph',
        sector: 'privateOutsideContract',
        distance: 700,
      },
      {
        service: 'middleSchool',
        name: 'Collège Jean Rostand',
        sector: 'public',
        distance: 900,
      },
    ]);

    expect(amenities.middleSchool).toEqual({
      nearest: {
        distance: 700,
        name: 'Collège Saint-Joseph',
        sector: 'privateOutsideContract',
      },
      withinOneKm: 2,
    });
  });

  it('breaks a tie on the distance by name', () => {
    const school = (name: string): AmenityCandidate => ({
      service: 'highSchool',
      name,
      sector: 'public',
      distance: 1200,
    });

    const amenities = nearbyAmenities([school('Lycée B'), school('Lycée A')]);

    expect(amenities.highSchool.nearest?.name).toBe('Lycée A');
  });
});
