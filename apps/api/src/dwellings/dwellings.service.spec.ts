import { Logger, NotFoundException } from '@nestjs/common';
import { type AddressSuggestion, DwellingSchema } from '@house-atlas/shared';
import type { SQL } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { PgDialect } from 'drizzle-orm/pg-core';
import type { AddressSearchService } from '../address-search/address-search.service.js';
import type { BuildingElectricityService } from './building-electricity.service.js';
import type { CollectiveDiagnosesService } from './collective-diagnoses.service.js';
import { DwellingsService } from './dwellings.service.js';

const address = {
  id: '31044_0329_00018',
  label: '18 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.49534,
  latitude: 43.61425,
};

const latest = {
  issuedOn: '2023-04-18',
  energyLabel: 'D',
  climateLabel: 'D',
  buildingType: 'maison',
  livingArea: 79.3,
  isNew: false,
};

const detail = {
  insulationOverall: 'good',
  insulationWalls: null,
  insulationRoof: null,
  insulationFloor: null,
  insulationWindows: null,
  heatingEnergy: 'gas',
  heatingSystem: null,
  hotWaterEnergy: 'gas',
  ventilation: null,
  airConditioning: false,
  summerComfort: null,
  primaryEnergyPerM2: 187.4,
  annualCost: 1234,
};

const details = {
  insulation: {
    overall: 'good',
    walls: null,
    roof: null,
    floor: null,
    windows: null,
  },
  heating: { energy: 'gas', system: null },
  hotWaterEnergy: 'gas',
  ventilation: null,
  airConditioning: false,
  summerComfort: null,
  primaryEnergyPerSquareMeter: 187,
  annualCost: 1230,
};

const characteristics = {
  groupBuildingCount: 3,
  usage: 'Résidentiel individuel',
  constructionYear: 1975,
  wallMaterials: 'BETON - BRIQUES',
  roofMaterials: 'TUILES',
  levelCount: 2,
  height: 6.2,
  dwellingCount: 1,
  solarThermalFavourable: null,
  probeGeothermalFavourable: null,
  probeMinorGeothermal: null,
  aquiferGeothermalFavourable: null,
  aquiferMinorGeothermal: null,
  aquiferGeothermalPotential: null,
  aquiferWellSpace: null,
  socialDwellingCount: null,
  hasAccessibleSocialDwelling: null,
};

const registered = {
  id: 'AA2582104',
  name: 'BOTANICA',
  lotCount: 44,
  dwellingLotCount: 18,
  parkingLotCount: 26,
  constructionPeriod: 'A_COMPTER_DE_2011',
  managerType: 'professionnel',
  mandate: 'Mandat en cours',
};

const parcels = [{ id: '31044000CB0555', area: 3021 }];
const zone = { code: '310440104', name: 'Le Château', commune: 'Balma' };

interface Calls {
  wheres: SQL[];
  orders: SQL[][];
}

/** A query builder whose every step can also be awaited, as Drizzle's are. */
function query(rows: unknown[], calls: Calls): unknown {
  const step = (): unknown =>
    Object.assign(Promise.resolve(rows), {
      from: step,
      innerJoin: step,
      leftJoin: step,
      where: (where: SQL) => {
        calls.wheres.push(where);
        return step();
      },
      orderBy: (...order: SQL[]) => {
        calls.orders.push(order);
        return step();
      },
      limit: step,
    });
  return step();
}

interface Tables {
  ofAddress?: unknown[];
  ofBuilding?: unknown[];
  parcels?: unknown[];
  zones?: unknown[];
  extracts?: unknown[];
  buildings?: unknown[];
}

function serviceFinding(found: AddressSuggestion | null, tables: Tables) {
  const calls: Calls = { wheres: [], orders: [] };
  const select = vi.fn<() => unknown>();
  for (const rows of [
    tables.ofAddress,
    tables.parcels,
    tables.zones,
    tables.extracts,
    tables.buildings,
    tables.ofBuilding,
  ]) {
    select.mockReturnValueOnce(query(rows ?? [], calls));
  }
  const findOne = vi
    .fn<AddressSearchService['findOne']>()
    .mockResolvedValue(found);
  const findElectricity = vi
    .fn<BuildingElectricityService['find']>()
    .mockResolvedValue(null);
  const service = new DwellingsService(
    { select } as unknown as NodePgDatabase,
    { findOne } as unknown as AddressSearchService,
    {
      find: vi.fn<CollectiveDiagnosesService['find']>().mockResolvedValue(null),
    } as unknown as CollectiveDiagnosesService,
    { find: findElectricity } as unknown as BuildingElectricityService,
  );
  return { service, select, findOne, findElectricity, calls };
}

const rendered = (fragment: SQL | undefined): string =>
  fragment === undefined ? '' : new PgDialect().sqlToQuery(fragment).sql;

describe('DwellingsService', () => {
  it('gives an address with its latest diagnosis, its parcels, its IRIS zone and the extract date', async () => {
    const { service, select, findOne } = serviceFinding(address, {
      ofAddress: [{ ...latest, detail, total: 1, constructionYear: 2000 }],
      parcels,
      zones: [{ ...zone, kind: 'H' }],
      extracts: [
        { source: 'ban', retrievedOn: '2026-11-18' },
        { source: 'dpe', retrievedOn: '2026-11-20' },
      ],
    });

    const dwelling = await service.findOne('31044_0329_00018');

    expect(dwelling).toEqual({
      address,
      diagnosis: { scope: 'address', ...latest, othersAtAddress: 0, details },
      constructionYear: 2000,
      buildingDetails: null,
      condominium: null,
      collective: null,
      parcels,
      iris: { ...zone, kind: 'housing' },
      retrievedOn: { ban: '2026-11-18', dpe: '2026-11-20' },
    });
    expect(DwellingSchema.parse(dwelling)).toEqual(dwelling);
    expect(findOne).toHaveBeenCalledWith('31044_0329_00018');
    expect(select).toHaveBeenCalledTimes(5);
  });

  it('describes the building and its registered condominium', async () => {
    const { service, findElectricity } = serviceFinding(address, {
      ofAddress: [{ ...latest, detail, total: 1, constructionYear: 2000 }],
      buildings: [{ details: characteristics, condominium: registered }],
    });

    const dwelling = await service.findOne('31044_0329_00018');

    expect(dwelling.buildingDetails).toEqual({
      groupBuildingCount: 3,
      usage: 'individualHousing',
      constructionYear: 1975,
      wallMaterials: ['concrete', 'brick'],
      roofMaterials: ['tile'],
      levelCount: 2,
      height: 6.2,
      dwellingCount: 1,
      renewablePotential: null,
      electricity: null,
      heritage: null,
      socialHousing: null,
      heatNetwork: null,
    });
    expect(findElectricity).not.toHaveBeenCalled();
    expect(dwelling.condominium).toEqual({
      ...registered,
      constructionPeriod: 'since2011',
      managerType: 'professional',
      mandate: 'current',
    });
    expect(DwellingSchema.parse(dwelling)).toEqual(dwelling);
  });

  it('has no condominium when the building has none in the registry', async () => {
    const { service } = serviceFinding(address, {
      buildings: [{ details: characteristics, condominium: null }],
    });

    const dwelling = await service.findOne('31044_0329_00018');

    expect(dwelling.buildingDetails?.groupBuildingCount).toBe(3);
    expect(dwelling.condominium).toBeNull();
  });

  it('counts the other diagnoses of the address and keeps the most recent construction year they give', async () => {
    const { service } = serviceFinding(address, {
      ofAddress: [{ ...latest, detail, total: 3, constructionYear: 1979 }],
    });

    const dwelling = await service.findOne('31044_0329_00018');

    expect(dwelling.diagnosis?.othersAtAddress).toBe(2);
    expect(dwelling.constructionYear).toBe(1979);
  });

  it('falls back on the latest diagnosis of the building when the address has none', async () => {
    const { service, calls } = serviceFinding(address, {
      ofBuilding: [{ ...latest, detail, total: 4, constructionYear: 2000 }],
    });

    const dwelling = await service.findOne('31044_0329_00014');

    expect(dwelling.diagnosis).toEqual({
      scope: 'building',
      ...latest,
      othersAtAddress: 0,
      details,
    });
    expect(dwelling.constructionYear).toBe(2000);
    expect(rendered(calls.wheres.at(-1))).toBe(
      '(("energy_diagnosis"."rnb_id" = $1) and (("energy_diagnosis"."energy_label" is not null)))',
    );
  });

  it('says what the data does not hold, without looking for a building it does not have', async () => {
    const { service, select } = serviceFinding({ ...address, rnbId: null }, {});

    expect(await service.findOne('31044_0418_00004')).toEqual({
      address: { ...address, rnbId: null },
      diagnosis: null,
      constructionYear: null,
      buildingDetails: null,
      condominium: null,
      collective: null,
      parcels: [],
      iris: null,
      retrievedOn: {},
    });
    expect(select).toHaveBeenCalledTimes(4);
  });

  it('has no diagnosis when neither the address nor its building has one', async () => {
    const { service, select } = serviceFinding(address, {});

    const dwelling = await service.findOne('31044_0329_00014');

    expect(dwelling.diagnosis).toBeNull();
    expect(dwelling.constructionYear).toBeNull();
    expect(select).toHaveBeenCalledTimes(6);
  });

  it.each([
    ['A', 'activity'],
    ['D', 'various'],
    ['Z', 'wholeCommune'],
  ])('names an IRIS zone of Insee type %s', async (kind, expected) => {
    const { service } = serviceFinding(address, {
      zones: [{ ...zone, kind }],
    });

    expect((await service.findOne('31044_0329_00018')).iris?.kind).toBe(
      expected,
    );
  });

  it('reports an IRIS type Insee does not define instead of guessing one', async () => {
    const warn = vi
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => undefined);
    const { service } = serviceFinding(address, {
      zones: [{ ...zone, kind: 'X' }],
    });

    expect((await service.findOne('31044_0329_00018')).iris?.kind).toBeNull();
    expect(warn).toHaveBeenCalledWith('IRIS 310440104 has an unknown type X');
    warn.mockRestore();
  });

  it('reports an unknown address without reading anything else', async () => {
    const { service, select } = serviceFinding(null, {});

    await expect(service.findOne('31044_9999_99999')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(select).not.toHaveBeenCalled();
  });

  it('prefers the latest diagnosis with an energy label, as the map does', async () => {
    const { service, calls } = serviceFinding(address, {});

    await service.findOne('31044_0329_00018');

    const [labelled, newest] = calls.orders[0] ?? [];
    expect(rendered(labelled)).toBe(
      '"energy_diagnosis"."energy_label" IS NULL',
    );
    expect(rendered(newest)).toBe(
      '"energy_diagnosis"."issued_on" DESC NULLS LAST',
    );
  });
});
