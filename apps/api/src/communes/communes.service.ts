import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Commune } from '@house-atlas/shared';
import { eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { communeArea } from '../db/areas.js';
import { address, building, irisZone } from '../db/schema.js';
import { IRIS_KINDS } from '../dwellings/dwellings.service.js';
import { NeighbourhoodsService } from '../neighbourhoods/neighbourhoods.service.js';

type CommuneNeighbourhood = Commune['neighbourhoods'][number];

const byFrenchName = (
  first: CommuneNeighbourhood,
  second: CommuneNeighbourhood,
): number =>
  first.name.localeCompare(second.name, 'fr') ||
  (first.code < second.code ? -1 : Number(first.code > second.code));

@Injectable()
export class CommunesService {
  constructor(
    @InjectDrizzle() private readonly db: NodePgDatabase,
    private readonly neighbourhoodsService: NeighbourhoodsService,
  ) {}

  async findOne(code: string): Promise<Commune> {
    const neighbourhoods = await this.neighbourhoodsOf(code);
    const [name, buildings, diagnoses, housing, livingStandard] =
      await Promise.all([
        this.nameOf(code),
        this.buildingsIn(code),
        this.neighbourhoodsService.diagnosesIn(communeArea(code), 'scan'),
        this.neighbourhoodsService.communeHousing(
          neighbourhoods.map((zone) => zone.code),
        ),
        this.neighbourhoodsService.communeLivingStandard(code),
      ]);
    return {
      code,
      name,
      buildings,
      neighbourhoods,
      ...diagnoses,
      housing,
      livingStandard,
    };
  }

  async neighbourhoodsOf(code: string): Promise<CommuneNeighbourhood[]> {
    const zones = await this.db
      .select({ code: irisZone.code, name: irisZone.name, kind: irisZone.kind })
      .from(irisZone)
      .where(eq(irisZone.communeCode, code));
    if (zones.length === 0) {
      throw new NotFoundException(`No commune ${code}`);
    }
    return zones
      .map((zone) => ({ ...zone, kind: IRIS_KINDS[zone.kind] ?? null }))
      .sort(byFrenchName);
  }

  private async nameOf(code: string): Promise<string> {
    const [place] = await this.db
      .select({ city: address.city })
      .from(address)
      .where(eq(address.communeCode, code))
      .groupBy(address.city)
      .orderBy(sql`count(*) DESC`, address.city)
      .limit(1);
    return place?.city ?? `Commune ${code}`;
  }

  private async buildingsIn(code: string): Promise<number> {
    const { rows } = await this.db.execute<{ buildings: string }>(sql`
      WITH zone AS (${communeArea(code)})
      SELECT count(*) AS buildings
      FROM zone z
      JOIN ${building} b ON ST_Intersects(z.geom, b.geom)
    `);
    return Number(rows[0]?.buildings ?? 0);
  }
}
