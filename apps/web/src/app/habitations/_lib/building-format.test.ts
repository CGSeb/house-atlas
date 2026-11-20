import { describe, expect, it } from 'vitest';
import {
  dwellingsLabel,
  heightLabel,
  levelsLabel,
  lotsLabel,
  managerTypeLabel,
  mandateLabel,
  periodLabel,
  roofMaterialsLabel,
  usageLabel,
  wallMaterialsLabel,
} from './building-format';

const condominium = {
  id: 'AA2582104',
  name: 'BOTANICA',
  lotCount: 44,
  dwellingLotCount: 18,
  parkingLotCount: 26,
  constructionPeriod: null,
  managerType: null,
  mandate: null,
};

describe('building labels', () => {
  it.each([
    ['individualHousing', 'habitat individuel'],
    ['collectiveHousing', 'habitat collectif'],
    ['tertiary', 'bureaux, commerces ou services'],
    ['industrial', 'activité industrielle'],
    ['outbuilding', 'dépendance (garage, abri…)'],
    [null, 'Usage non renseigné'],
  ] as const)('says the usage %s', (usage, expected) => {
    expect(usageLabel(usage)).toBe(expected);
  });

  it('joins the materials with "et", in the order of the source', () => {
    expect(wallMaterialsLabel(['concrete', 'brick'])).toBe('béton et briques');
    expect(wallMaterialsLabel(['agglomerate'])).toBe('aggloméré (parpaings)');
    expect(wallMaterialsLabel(['wood', 'millstone', 'stone', 'other'])).toBe(
      'bois, meulière, pierre et autre matériau',
    );
    expect(roofMaterialsLabel(['tile', 'zincAluminium'])).toBe(
      'tuiles et zinc ou aluminium',
    );
    expect(roofMaterialsLabel(['slate', 'concrete', 'other'])).toBe(
      'ardoises, béton et autre matériau',
    );
    expect(wallMaterialsLabel([])).toBe('Matériau non renseigné');
    expect(roofMaterialsLabel([])).toBe('Matériau non renseigné');
  });

  it.each([
    [1, '1 niveau (plain-pied)'],
    [2, '2 niveaux (rez-de-chaussée + 1 étage)'],
    [5, '5 niveaux (rez-de-chaussée + 4 étages)'],
    [null, 'Nombre de niveaux non renseigné'],
  ])('says %s levels', (levels, expected) => {
    expect(levelsLabel(levels)).toBe(expected);
  });

  it.each([
    [5.6, 'environ 6 m'],
    [0.5, 'environ 1 m'],
    [0.4, 'Hauteur non renseignée'],
    [9, 'environ 9 m'],
    [null, 'Hauteur non renseignée'],
  ])('rounds the height %s to the meter', (height, expected) => {
    expect(heightLabel(height)).toBe(expected);
  });

  it.each([
    [0, 'Aucun logement recensé'],
    [1, '1 logement'],
    [12, '12 logements'],
    [null, 'Nombre de logements non renseigné'],
  ])('counts %s dwellings', (dwellings, expected) => {
    expect(dwellingsLabel(dwellings)).toBe(expected);
  });
});

describe('condominium labels', () => {
  it('details the lots', () => {
    expect(lotsLabel(condominium)).toBe(
      '44 lots, dont 18 d’habitation et 26 de stationnement',
    );
    expect(lotsLabel({ ...condominium, parkingLotCount: null })).toBe(
      '44 lots',
    );
    expect(lotsLabel({ ...condominium, lotCount: null })).toBe(
      'Nombre de lots non renseigné',
    );
  });

  it.each([
    ['before1949', 'avant 1949'],
    ['from1949To1960', 'de 1949 à 1960'],
    ['from1961To1974', 'de 1961 à 1974'],
    ['from1975To1993', 'de 1975 à 1993'],
    ['from1994To2000', 'de 1994 à 2000'],
    ['from2001To2010', 'de 2001 à 2010'],
    ['since2011', 'depuis 2011'],
    [null, 'Période de construction non renseignée'],
  ] as const)('says the period %s', (period, expected) => {
    expect(periodLabel(period)).toBe(expected);
  });

  it.each([
    ['professional', 'syndic professionnel'],
    ['volunteer', 'syndic bénévole'],
    [null, 'Type de syndic non renseigné'],
  ] as const)('says the manager type %s', (managerType, expected) => {
    expect(managerTypeLabel(managerType)).toBe(expected);
  });

  it.each([
    ['current', 'Mandat en cours'],
    ['none', 'Pas de mandat en cours'],
    ['expiredWithoutSuccessor', 'Mandat expiré sans successeur déclaré'],
    ['expiredWithSuccessor', 'Mandat expiré avec successeur déclaré'],
    [null, 'Mandat non renseigné'],
  ] as const)('says the mandate %s', (mandate, expected) => {
    expect(mandateLabel(mandate)).toBe(expected);
  });
});
