import { type HeritageRecord, buildingHeritage } from './building-heritage.js';

const NONE: HeritageRecord = {
  isHistoricMonument: null,
  inMonumentSurroundings: null,
  hasPlanHeritage: null,
  historicMonumentName: null,
  historicMonumentDistance: null,
};

const heritageOf = (record: Partial<HeritageRecord>) =>
  buildingHeritage({ ...NONE, ...record });

describe('buildingHeritage', () => {
  it('has no heritage without any true indication', () => {
    expect(heritageOf({})).toBeNull();
    expect(
      heritageOf({
        isHistoricMonument: false,
        inMonumentSurroundings: false,
        hasPlanHeritage: false,
        historicMonumentName: 'château',
        historicMonumentDistance: 12,
      }),
    ).toBeNull();
  });

  it('keeps only the monument status of a monument also in surroundings, without its distance', () => {
    expect(
      heritageOf({
        isHistoricMonument: true,
        inMonumentSurroundings: true,
        hasPlanHeritage: false,
        historicMonumentName: 'Château de Thégra',
        historicMonumentDistance: 0,
      }),
    ).toEqual({
      monumentStatus: 'monument',
      monument: { name: 'Château de Thégra', distance: null },
      planHeritage: false,
    });
  });

  it('gives the name and the distance of the monument a building surrounds', () => {
    expect(
      heritageOf({
        inMonumentSurroundings: true,
        hasPlanHeritage: true,
        historicMonumentName: 'eglise saint-roch',
        historicMonumentDistance: 88,
      }),
    ).toEqual({
      monumentStatus: 'surroundings',
      monument: { name: 'eglise saint-roch', distance: 88 },
      planHeritage: true,
    });
  });

  it('keeps a distance of 0 and drops a negative one', () => {
    const surrounding = (historicMonumentDistance: number) =>
      heritageOf({
        inMonumentSurroundings: true,
        historicMonumentName: 'Immeuble',
        historicMonumentDistance,
      })?.monument?.distance;

    expect(surrounding(0)).toBe(0);
    expect(surrounding(-3)).toBeNull();
  });

  it('has no monument without a name', () => {
    expect(
      heritageOf({
        inMonumentSurroundings: true,
        historicMonumentName: '  ',
        historicMonumentDistance: 40,
      }),
    ).toEqual({
      monumentStatus: 'surroundings',
      monument: null,
      planHeritage: false,
    });
  });

  it('describes a building only the local plan marks', () => {
    expect(
      heritageOf({
        isHistoricMonument: false,
        hasPlanHeritage: true,
        historicMonumentName: 'château',
      }),
    ).toEqual({ monumentStatus: null, monument: null, planHeritage: true });
  });
});
