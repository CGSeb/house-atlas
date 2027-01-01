import { buildingDetails, condominium } from './building-details.js';

const record = {
  groupBuildingCount: 1,
  usage: null,
  constructionYear: null,
  wallMaterials: null,
  roofMaterials: null,
  levelCount: null,
  height: null,
  dwellingCount: null,
  solarThermalFavourable: null,
  probeGeothermalFavourable: null,
  probeMinorGeothermal: null,
  aquiferGeothermalFavourable: null,
  aquiferMinorGeothermal: null,
  aquiferGeothermalPotential: null,
  aquiferWellSpace: null,
  isHistoricMonument: null,
  inMonumentSurroundings: null,
  hasPlanHeritage: null,
  historicMonumentName: null,
  historicMonumentDistance: null,
  socialDwellingCount: null,
  hasAccessibleSocialDwelling: null,
  heatNetworkDistance: null,
  heatNetworkPlanned: null,
  inHeatNetworkPriorityArea: null,
};

const registered = {
  id: 'AA0363358',
  name: 'EQUATEUR',
  lotCount: 63,
  dwellingLotCount: 29,
  parkingLotCount: 34,
  constructionPeriod: null,
  managerType: null,
  mandate: null,
};

describe('buildingDetails', () => {
  it.each([
    ['Résidentiel individuel', 'individualHousing'],
    ['Résidentiel collectif', 'collectiveHousing'],
    ['Tertiaire & Autres', 'tertiary'],
    ['Secondaire', 'industrial'],
    ['Dépendance', 'outbuilding'],
    ['Inconnu', null],
  ])('reads the land file usage %s', (usage, expected) => {
    expect(buildingDetails({ ...record, usage }).usage).toBe(expected);
  });

  it('keeps the materials in the order of the source', () => {
    const details = buildingDetails({
      ...record,
      wallMaterials: 'AGGLOMERE - BRIQUES',
      roofMaterials: 'TUILES - ZINC ALUMINIUM',
    });

    expect(details.wallMaterials).toEqual(['agglomerate', 'brick']);
    expect(details.roofMaterials).toEqual(['tile', 'zincAluminium']);
  });

  it.each([['INDETERMINE'], [''], [null]])(
    'gives no material for %s',
    (codes) => {
      expect(buildingDetails({ ...record, wallMaterials: codes })).toEqual(
        expect.objectContaining({ wallMaterials: [] }),
      );
    },
  );

  it.each([
    [0.9, 4, null],
    [4.4, 20, null],
    [5.9, 4, null],
    [6.1, 4, 6.1],
    [6, 4, 6],
    [0.9, null, 0.9],
  ])(
    'keeps the height %s for %s levels only when it gives at least 1.5 m per level',
    (height, levelCount, expected) => {
      const details = buildingDetails({ ...record, height, levelCount });

      expect(details.height).toBe(expected);
      expect(details.levelCount).toBe(levelCount);
    },
  );

  it('treats no level and no height as unknown, but keeps zero dwellings', () => {
    expect(
      buildingDetails({
        ...record,
        levelCount: 0,
        height: 0,
        dwellingCount: 0,
      }),
    ).toEqual(
      expect.objectContaining({
        levelCount: null,
        height: null,
        dwellingCount: 0,
      }),
    );
  });
});

describe('condominium', () => {
  it.each([
    ['AVANT_1949', 'before1949'],
    ['DE_1949_A_1960', 'from1949To1960'],
    ['DE_1961_A_1974', 'from1961To1974'],
    ['DE_1975_A_1993', 'from1975To1993'],
    ['DE_1994_A_2000', 'from1994To2000'],
    ['DE_2001_A_2010', 'from2001To2010'],
    ['A_COMPTER_DE_2011', 'since2011'],
    ['NON_CONNUE', null],
    ['non renseigné', null],
  ])('reads the construction period %s', (period, expected) => {
    expect(
      condominium({ ...registered, constructionPeriod: period })
        .constructionPeriod,
    ).toBe(expected);
  });

  it.each([
    ['professionnel', 'professional'],
    ['bénévole', 'volunteer'],
    ['non connu', null],
  ])('reads the manager type %s', (managerType, expected) => {
    expect(condominium({ ...registered, managerType }).managerType).toBe(
      expected,
    );
  });

  it.each([
    ['Mandat en cours', 'current'],
    ['Pas de mandat en cours', 'none'],
    ['Mandat expiré sans successeur déclaré', 'expiredWithoutSuccessor'],
    ['Mandat expiré avec successeur déclaré', 'expiredWithSuccessor'],
  ])('reads the mandate %s', (mandate, expected) => {
    expect(condominium({ ...registered, mandate }).mandate).toBe(expected);
  });
});
