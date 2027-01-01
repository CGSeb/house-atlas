import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { NeighbourhoodPrices } from '@house-atlas/shared';
import { eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { neighbourhoodArea } from '../db/areas.js';
import { irisZone } from '../db/schema.js';
import { publishedPrices } from './price-masking.js';
import { periodEndingWithLatestSale, salesGroups } from './sales.js';

@Injectable()
export class NeighbourhoodPricesService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async findOne(code: string): Promise<NeighbourhoodPrices> {
    const [zone] = await this.db
      .select({ code: irisZone.code })
      .from(irisZone)
      .where(eq(irisZone.code, code));
    if (zone === undefined) {
      throw new NotFoundException(`No neighbourhood ${code}`);
    }
    const period = await periodEndingWithLatestSale(this.db);
    const groups =
      period === null
        ? []
        : await salesGroups(this.db, neighbourhoodArea(code), period);
    return {
      code,
      period,
      propertyTypes: publishedPrices(groups, period),
    };
  }
}
