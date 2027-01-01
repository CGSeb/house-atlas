import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type {
  Dwelling,
  DwellingIris,
  DwellingParcel,
  DwellingPermit,
} from '@house-atlas/shared';
import { type SQL, and, asc, eq, isNotNull, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { AddressSearchService } from '../address-search/address-search.service.js';
import { buildingDetails, condominium } from './building-details.js';
import { HEAT_NETWORK_COLUMNS } from './building-heat-network.js';
import { HERITAGE_COLUMNS } from './building-heritage.js';
import { SOCIAL_HOUSING_COLUMNS } from './building-social-housing.js';
import { BuildingElectricityService } from './building-electricity.service.js';
import { CollectiveDiagnosesService } from './collective-diagnoses.service.js';
import { DETAIL_COLUMNS, diagnosisDetails } from './diagnosis-details.js';
import { INTERNET_COLUMNS, dwellingInternet } from './dwelling-internet.js';
import { PERMIT_COLUMNS, dwellingPermit } from './dwelling-permits.js';
import { RENEWABLE_COLUMNS } from './renewable-potential.js';
import {
  address,
  buildingCharacteristics,
  condominium as condominiumTable,
  energyDiagnosis,
  internetAccess,
  internetAddress,
  irisZone,
  parcel,
  parcelPermit,
  sourceExtract,
} from '../db/schema.js';

const addressParcel = sql<string>`address_parcel.id`;

/** Insee IRIS types: H housing, A activity, D various (parks, woods…), Z a commune not split into IRIS. */
export const IRIS_KINDS: Record<string, NonNullable<DwellingIris['kind']>> = {
  H: 'housing',
  A: 'activity',
  D: 'various',
  Z: 'wholeCommune',
};

type Retained = Pick<Dwelling, 'diagnosis' | 'constructionYear'>;

type Building = Pick<Dwelling, 'buildingDetails' | 'condominium'>;

const NO_BUILDING: Building = { buildingDetails: null, condominium: null };

const NO_DIAGNOSIS: Retained = { diagnosis: null, constructionYear: null };

@Injectable()
export class DwellingsService {
  private readonly logger = new Logger(DwellingsService.name);

  constructor(
    @InjectDrizzle() private readonly db: NodePgDatabase,
    private readonly addressSearchService: AddressSearchService,
    private readonly collectiveDiagnosesService: CollectiveDiagnosesService,
    private readonly buildingElectricityService: BuildingElectricityService,
  ) {}

  /** What the open data says about an address: its building, diagnosis, parcels and IRIS zone. */
  async findOne(addressId: string): Promise<Dwelling> {
    const found = await this.addressSearchService.findOne(addressId);
    if (found === null) {
      throw new NotFoundException(`No address ${addressId}`);
    }
    const [
      retained,
      parcels,
      iris,
      retrievedOn,
      building,
      collective,
      permits,
      internet,
    ] = await Promise.all([
      this.retainedDiagnosis(addressId, found.rnbId),
      this.parcels(addressId),
      this.iris(addressId),
      this.retrievedOn(),
      this.building(found.rnbId),
      this.collectiveDiagnosesService.find(addressId, found.rnbId),
      this.permits(addressId),
      this.internet(addressId),
    ]);
    return {
      address: found,
      ...retained,
      ...building,
      collective,
      parcels,
      iris,
      retrievedOn,
      permits,
      internet,
    };
  }

  private async building(rnbId: string | null): Promise<Building> {
    if (rnbId === null) return NO_BUILDING;
    const [found] = await this.db
      .select({
        groupId: buildingCharacteristics.groupId,
        details: {
          groupBuildingCount: buildingCharacteristics.groupBuildingCount,
          usage: buildingCharacteristics.usage,
          constructionYear: buildingCharacteristics.constructionYear,
          wallMaterials: buildingCharacteristics.wallMaterials,
          roofMaterials: buildingCharacteristics.roofMaterials,
          levelCount: buildingCharacteristics.levelCount,
          height: buildingCharacteristics.height,
          dwellingCount: buildingCharacteristics.dwellingCount,
          ...RENEWABLE_COLUMNS,
          ...HERITAGE_COLUMNS,
          ...SOCIAL_HOUSING_COLUMNS,
          ...HEAT_NETWORK_COLUMNS,
        },
        condominium: {
          id: condominiumTable.id,
          name: condominiumTable.name,
          lotCount: condominiumTable.lotCount,
          dwellingLotCount: condominiumTable.dwellingLotCount,
          parkingLotCount: condominiumTable.parkingLotCount,
          constructionPeriod: condominiumTable.constructionPeriod,
          managerType: condominiumTable.managerType,
          mandate: condominiumTable.mandate,
        },
      })
      .from(buildingCharacteristics)
      .leftJoin(
        condominiumTable,
        eq(condominiumTable.id, buildingCharacteristics.condominiumId),
      )
      .where(eq(buildingCharacteristics.rnbId, rnbId))
      .limit(1);
    if (found === undefined) return NO_BUILDING;
    const details = buildingDetails(found.details);
    const electricity =
      details.usage === 'collectiveHousing'
        ? await this.buildingElectricityService.find(found.groupId)
        : null;
    return {
      buildingDetails: { ...details, electricity },
      condominium:
        found.condominium === null ? null : condominium(found.condominium),
    };
  }

  /** The diagnoses of the address, else the labelled ones of its building, as the map panel shows it. */
  private async retainedDiagnosis(
    addressId: string,
    rnbId: string | null,
  ): Promise<Retained> {
    const ofAddress = await this.latestDiagnosis(
      'address',
      eq(energyDiagnosis.addressId, addressId),
    );
    if (ofAddress !== null || rnbId === null) return ofAddress ?? NO_DIAGNOSIS;
    return (
      (await this.latestDiagnosis(
        'building',
        and(
          eq(energyDiagnosis.rnbId, rnbId),
          isNotNull(energyDiagnosis.energyLabel),
        ),
      )) ?? NO_DIAGNOSIS
    );
  }

  /** The latest labelled diagnosis matching `where`, the count of the others and the most recent construction year they give. */
  private async latestDiagnosis(
    scope: 'address' | 'building',
    where: SQL | undefined,
  ): Promise<Retained | null> {
    const [latest] = await this.db
      .select({
        issuedOn: energyDiagnosis.issuedOn,
        energyLabel: energyDiagnosis.energyLabel,
        climateLabel: energyDiagnosis.climateLabel,
        buildingType: energyDiagnosis.buildingType,
        livingArea: energyDiagnosis.livingArea,
        isNew: energyDiagnosis.isNew,
        detail: DETAIL_COLUMNS,
        total: sql<number>`count(*) OVER ()`.mapWith(Number),
        constructionYear: sql<
          number | null
        >`max(${energyDiagnosis.constructionYear}) OVER ()`,
      })
      .from(energyDiagnosis)
      .where(where)
      .orderBy(
        sql`${energyDiagnosis.energyLabel} IS NULL`,
        sql`${energyDiagnosis.issuedOn} DESC NULLS LAST`,
        asc(energyDiagnosis.id),
      )
      .limit(1);
    if (latest === undefined) return null;
    const { total, constructionYear, detail, ...diagnosis } = latest;
    const othersAtAddress = scope === 'address' ? total - 1 : 0;
    const details = diagnosisDetails(detail, diagnosis.buildingType);
    return {
      diagnosis: { scope, ...diagnosis, othersAtAddress, details },
      constructionYear,
    };
  }

  /** Every parcel the address names, even one the cadastre extract does not hold. */
  private parcels(addressId: string): Promise<DwellingParcel[]> {
    return this.db
      .select({ id: addressParcel, area: parcel.area })
      .from(address)
      .innerJoin(
        sql`unnest(${address.parcelIds}) AS address_parcel(id)`,
        sql`true`,
      )
      .leftJoin(parcel, eq(parcel.id, addressParcel))
      .where(eq(address.id, addressId))
      .orderBy(addressParcel);
  }

  private async permits(addressId: string): Promise<DwellingPermit[]> {
    const records = await this.db
      .select({
        ...PERMIT_COLUMNS,
        hasParcelLink: sql<boolean>`bool_or(${parcelPermit.link} = 'parcel')`,
      })
      .from(parcelPermit)
      .innerJoin(
        address,
        sql`${parcelPermit.parcelId} = ANY(${address.parcelIds})`,
      )
      .where(eq(address.id, addressId))
      .groupBy(...Object.values(PERMIT_COLUMNS))
      .orderBy(
        sql`${parcelPermit.authorizedOn} DESC NULLS LAST`,
        asc(parcelPermit.permitNumber),
      );
    return records.flatMap((record) => dwellingPermit(record) ?? []);
  }

  private async internet(addressId: string): Promise<Dwelling['internet']> {
    const records = await this.db
      .select(INTERNET_COLUMNS)
      .from(internetAddress)
      .leftJoin(
        internetAccess,
        eq(internetAccess.addressId, internetAddress.addressId),
      )
      .where(eq(internetAddress.addressId, addressId));
    return dwellingInternet(records);
  }

  private async iris(addressId: string): Promise<DwellingIris | null> {
    const [zone] = await this.db
      .select({
        code: irisZone.code,
        name: irisZone.name,
        kind: irisZone.kind,
        commune: address.city,
      })
      .from(irisZone)
      .innerJoin(address, sql`ST_Covers(${irisZone.geom}, ${address.geom})`)
      .where(eq(address.id, addressId))
      .orderBy(irisZone.code)
      .limit(1);
    if (zone === undefined) return null;
    const kind = IRIS_KINDS[zone.kind] ?? null;
    if (kind === null) {
      this.logger.warn(`IRIS ${zone.code} has an unknown type ${zone.kind}`);
    }
    return { ...zone, kind };
  }

  private async retrievedOn(): Promise<Dwelling['retrievedOn']> {
    const sources = await this.db
      .select({
        source: sourceExtract.source,
        retrievedOn: sourceExtract.retrievedOn,
      })
      .from(sourceExtract);
    return Object.fromEntries(
      sources.map(({ source, retrievedOn }) => [source, retrievedOn]),
    );
  }
}
