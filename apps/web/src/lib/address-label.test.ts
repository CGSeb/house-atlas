import { describe, expect, it } from 'vitest';
import { streetOf } from './address-label';

describe('streetOf', () => {
  it.each([
    ['14 Rue Floréal, 31130 Balma', '14 Rue Floréal'],
    ['4 Allées de Gramont, 31130 Balma', '4 Allées de Gramont'],
    ['Lieu-dit Le Bourg, 31130 Saint-Jean-de-Luz', 'Lieu-dit Le Bourg'],
    [
      'Résidence Les Pins, 3 Rue Haute, 31130 Balma',
      'Résidence Les Pins, 3 Rue Haute',
    ],
  ])('keeps %s without its postcode and commune', (label, street) => {
    expect(streetOf(label)).toBe(street);
  });

  it.each([
    ['14 Rue Floréal'],
    ['14 Rue Floréal 31130 Balma'],
    ['14 Rue Floréal, Balma'],
    ['14 Rue Floréal, 3113 Balma'],
    [''],
  ])(
    'keeps %j whole when it does not end with a postcode and a commune',
    (label) => {
      expect(streetOf(label)).toBe(label);
    },
  );
});
