import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type {
  CommuneRents,
  NeighbourhoodRents,
  PropertyType,
} from '@house-atlas/shared';
import { eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { communeRent, irisZone, sourceExtract } from '../db/schema.js';
import { rentEstimate } from './rent-estimate.js';

const SOURCE = 'rent-map';
const PROPERTY_TYPES: readonly PropertyType[] = ['apartment', 'house'];

@Injectable()
export class NeighbourhoodRentsService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async findOne(code: string): Promise<NeighbourhoodRents> {
    const [zone] = await this.db
      .select({ communeCode: irisZone.communeCode })
      .from(irisZone)
      .where(eq(irisZone.code, code));
    if (zone === undefined) {
      throw new NotFoundException(`No neighbourhood ${code}`);
    }
    const { communeCode } = zone;
    return { code, communeCode, ...(await this.communeRents(communeCode)) };
  }

  async findCommune(code: string): Promise<CommuneRents> {
    const [zone] = await this.db
      .select({ code: irisZone.code })
      .from(irisZone)
      .where(eq(irisZone.communeCode, code))
      .limit(1);
    if (zone === undefined) {
      throw new NotFoundException(`No commune ${code}`);
    }
    return { code, ...(await this.communeRents(code)) };
  }

  private async communeRents(
    communeCode: string,
  ): Promise<Omit<CommuneRents, 'code'>> {
    const [rows, retrievedOn] = await Promise.all([
      this.rents(communeCode),
      this.retrievedOn(),
    ]);
    return {
      propertyTypes: PROPERTY_TYPES.map((propertyType) => ({
        propertyType,
        estimate: rentEstimate(
          rows.find((row) => row.propertyType === propertyType),
        ),
      })),
      retrievedOn,
    };
  }

  private rents(communeCode: string) {
    return this.db
      .select({
        propertyType: communeRent.propertyType,
        rentPerSqm: communeRent.rentPerSqm,
        lowerPerSqm: communeRent.lowerPerSqm,
        upperPerSqm: communeRent.upperPerSqm,
        scale: communeRent.scale,
        listings: communeRent.listings,
        adjustedR2: communeRent.adjustedR2,
      })
      .from(communeRent)
      .where(eq(communeRent.communeCode, communeCode));
  }

  private async retrievedOn(): Promise<string | null> {
    const [source] = await this.db
      .select({ retrievedOn: sourceExtract.retrievedOn })
      .from(sourceExtract)
      .where(eq(sourceExtract.source, SOURCE));
    return source?.retrievedOn ?? null;
  }
}
