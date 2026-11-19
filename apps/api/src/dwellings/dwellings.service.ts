import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type {
  Dwelling,
  DwellingDiagnosis,
  DwellingParcel,
} from '@house-atlas/shared';
import { asc, eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { AddressSearchService } from '../address-search/address-search.service.js';
import { address, energyDiagnosis, irisZone, parcel } from '../db/schema.js';

const addressParcel = sql<string>`address_parcel.id`;

@Injectable()
export class DwellingsService {
  constructor(
    @InjectDrizzle() private readonly db: NodePgDatabase,
    private readonly addressSearchService: AddressSearchService,
  ) {}

  /** What the open data says about an address: its building, latest diagnosis, parcels and IRIS zone. */
  async findOne(addressId: string): Promise<Dwelling> {
    const found = await this.addressSearchService.findOne(addressId);
    if (found === null) {
      throw new NotFoundException(`No address ${addressId}`);
    }
    const [diagnosis, parcels, iris] = await Promise.all([
      this.latestDiagnosis(addressId),
      this.parcels(addressId),
      this.iris(addressId),
    ]);
    return { address: found, diagnosis, parcels, iris };
  }

  /** The latest diagnosis with an energy label, as the map colors buildings; a label-less one only when no other exists. */
  private async latestDiagnosis(
    addressId: string,
  ): Promise<DwellingDiagnosis | null> {
    const [latest] = await this.db
      .select({
        issuedOn: energyDiagnosis.issuedOn,
        energyLabel: energyDiagnosis.energyLabel,
        climateLabel: energyDiagnosis.climateLabel,
        buildingType: energyDiagnosis.buildingType,
        constructionYear: energyDiagnosis.constructionYear,
        livingArea: energyDiagnosis.livingArea,
      })
      .from(energyDiagnosis)
      .where(eq(energyDiagnosis.addressId, addressId))
      .orderBy(
        sql`${energyDiagnosis.energyLabel} IS NULL`,
        sql`${energyDiagnosis.issuedOn} DESC NULLS LAST`,
        asc(energyDiagnosis.id),
      )
      .limit(1);
    return latest ?? null;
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

  private async iris(addressId: string): Promise<Dwelling['iris']> {
    const [zone] = await this.db
      .select({ code: irisZone.code, name: irisZone.name })
      .from(irisZone)
      .innerJoin(address, sql`ST_Covers(${irisZone.geom}, ${address.geom})`)
      .where(eq(address.id, addressId))
      .orderBy(irisZone.code)
      .limit(1);
    return zone ?? null;
  }
}
