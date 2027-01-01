import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { CommunePrices } from '@house-atlas/shared';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { communeArea, communeNeighbourhoodAreas } from '../db/areas.js';
import { CommunesService } from '../communes/communes.service.js';
import {
  type SalesGroup,
  publishedMedian,
  publishedPrices,
} from './price-masking.js';
import {
  type Period,
  type ZoneSales,
  apartmentSalesByZone,
  periodEndingWithLatestSale,
  salesGroups,
} from './sales.js';

@Injectable()
export class CommunePricesService {
  constructor(
    @InjectDrizzle() private readonly db: NodePgDatabase,
    private readonly communesService: CommunesService,
  ) {}

  async findOne(code: string): Promise<CommunePrices> {
    const neighbourhoods = await this.communesService.neighbourhoodsOf(code);
    const period = await periodEndingWithLatestSale(this.db);
    const [groups, zoneSales] = await this.sales(code, period);
    return {
      code,
      period,
      propertyTypes: publishedPrices(groups, period),
      neighbourhoods: neighbourhoods.map((neighbourhood) => ({
        code: neighbourhood.code,
        medianPricePerSqm: publishedMedian(
          zoneSales.find((zone) => zone.code === neighbourhood.code),
        ),
      })),
    };
  }

  private sales(
    code: string,
    period: Period | null,
  ): Promise<[SalesGroup[], ZoneSales[]]> {
    if (period === null) return Promise.resolve([[], []]);
    return Promise.all([
      salesGroups(this.db, communeArea(code), period),
      apartmentSalesByZone(this.db, communeNeighbourhoodAreas(code), period),
    ]);
  }
}
