import { rentEstimate } from './rent-estimate.js';

const balma = {
  rentPerSqm: 13.5358,
  lowerPerSqm: 11.7484,
  upperPerSqm: 15.5953,
  scale: 'commune',
  listings: 2253,
  adjustedR2: 0.9058,
};

describe('rentEstimate', () => {
  it('keeps a reliable estimate of the commune', () => {
    expect(rentEstimate(balma)).toEqual({
      rentPerSqm: 13.5358,
      lowerPerSqm: 11.7484,
      upperPerSqm: 15.5953,
      scale: 'commune',
      reliability: 'reliable',
    });
  });

  it.each(['maille', 'EPCI'])(
    'says that a %s estimate comes from nearby communes',
    (scale) => {
      expect(rentEstimate({ ...balma, scale })).toMatchObject({
        scale: 'nearbyCommunes',
      });
    },
  );

  it.each([
    [29, 0.9, 'fewListings'],
    [30, 0.9, 'reliable'],
    [30, 0.49, 'poorFit'],
    [30, 0.5, 'reliable'],
    [11, 0.2, 'fewListings'],
  ])(
    'with %i listings and an adjusted R² of %f, the estimate is %s',
    (listings, adjustedR2, reliability) => {
      expect(rentEstimate({ ...balma, listings, adjustedR2 })).toMatchObject({
        reliability,
      });
    },
  );

  it('has no estimate without a row or with an unknown scale', () => {
    expect(rentEstimate(undefined)).toBeNull();
    expect(rentEstimate({ ...balma, scale: 'département' })).toBeNull();
  });
});
