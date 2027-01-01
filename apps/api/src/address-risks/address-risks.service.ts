import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type {
  AddressRisks,
  DisasterType,
  PreventionPlan,
} from '@house-atlas/shared';
import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  address,
  clayExposureZone,
  communeHazard,
  communeListedRisk,
  naturalDisasterOrder,
  noiseExposureZone,
  preventionPlan,
} from '../db/schema.js';
import { groupListedRisks } from './listed-risks.js';

const CLAY_EXPOSURES: Record<number, AddressRisks['clayExposure']> = {
  1: 'low',
  2: 'medium',
  3: 'high',
};

type NoiseSide = NonNullable<AddressRisks['noiseExposure']['road']>;

function stronger(
  band: NoiseSide | null,
  lowDb: number,
  highDb: number | null,
): NoiseSide {
  if (band === null) return { low: lowDb, high: highDb };
  if (band.high === null) return band;
  if (highDb === null) return { low: lowDb, high: highDb };
  return highDb > band.high ? { low: lowDb, high: highDb } : band;
}

const PLAN_STATES: Record<string, PreventionPlan['state']> = {
  Opposable: 'inForce',
  Prescrit: 'inPreparation',
};

type Hazard = Pick<AddressRisks, 'seismicZone' | 'radonClass'>;

@Injectable()
export class AddressRisksService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async findOne(addressId: string): Promise<AddressRisks> {
    const [found] = await this.db
      .select({
        communeCode: address.communeCode,
        clayLevel: sql<number | null>`(
          SELECT max(${clayExposureZone.level}) FROM ${clayExposureZone}
          WHERE ST_Covers(${clayExposureZone.geom}, ${address.geom})
        )`,
      })
      .from(address)
      .where(eq(address.id, addressId));
    if (found === undefined) {
      throw new NotFoundException(`No address ${addressId}`);
    }
    const { communeCode, clayLevel } = found;
    const [hazard, listed, preventionPlans, disasters] = await Promise.all([
      this.hazard(communeCode),
      this.listedRisks(communeCode),
      this.preventionPlans(communeCode),
      this.disasters(communeCode),
    ]);
    return {
      communeCode,
      clayExposure: CLAY_EXPOSURES[clayLevel ?? 0] ?? null,
      ...hazard,
      ...groupListedRisks(listed),
      preventionPlans,
      disasters,
      noiseExposure: await this.noise(addressId),
    };
  }

  private async noise(
    addressId: string,
  ): Promise<AddressRisks['noiseExposure']> {
    const covering = await this.db
      .select({
        infrastructure: noiseExposureZone.infrastructure,
        lowDb: noiseExposureZone.lowDb,
        highDb: noiseExposureZone.highDb,
      })
      .from(noiseExposureZone)
      .where(
        sql`ST_Covers(${noiseExposureZone.geom}, (SELECT geom FROM address WHERE id = ${addressId}))`,
      );
    let road: NoiseSide | null = null;
    let rail: NoiseSide | null = null;
    for (const { infrastructure, lowDb, highDb } of covering) {
      if (infrastructure === 'road') road = stronger(road, lowDb, highDb);
      else if (infrastructure === 'rail') rail = stronger(rail, lowDb, highDb);
    }
    return { road, rail };
  }

  private async hazard(communeCode: string): Promise<Hazard> {
    const [zoning] = await this.db
      .select({
        seismicZone: communeHazard.seismicZone,
        radonClass: communeHazard.radonClass,
      })
      .from(communeHazard)
      .where(eq(communeHazard.communeCode, communeCode));
    return zoning ?? { seismicZone: null, radonClass: null };
  }

  private listedRisks(communeCode: string) {
    return this.db
      .select({
        code: communeListedRisk.code,
        label: communeListedRisk.label,
        familyCode: communeListedRisk.familyCode,
      })
      .from(communeListedRisk)
      .where(eq(communeListedRisk.communeCode, communeCode));
  }

  private async preventionPlans(
    communeCode: string,
  ): Promise<PreventionPlan[]> {
    const plans = await this.db
      .select({
        name: preventionPlan.name,
        risks: preventionPlan.risks,
        state: preventionPlan.state,
        approvedOn: preventionPlan.approvedOn,
      })
      .from(preventionPlan)
      .where(
        and(
          eq(preventionPlan.communeCode, communeCode),
          inArray(preventionPlan.state, Object.keys(PLAN_STATES)),
        ),
      )
      .orderBy(
        sql`${preventionPlan.kind} <> 'natural'`,
        sql`${preventionPlan.approvedOn} DESC NULLS LAST`,
        asc(preventionPlan.name),
      );
    return plans.flatMap(({ state, ...plan }) => {
      const known = PLAN_STATES[state];
      return known === undefined ? [] : [{ ...plan, state: known }];
    });
  }

  private disasters(communeCode: string): Promise<DisasterType[]> {
    const latest = sql<string>`max(${naturalDisasterOrder.publishedOn})::text`;
    return this.db
      .select({
        label: sql<string>`min(${naturalDisasterOrder.typeLabel})`,
        orders: sql<number>`count(*)`.mapWith(Number),
        latestPublishedOn: latest,
      })
      .from(naturalDisasterOrder)
      .where(eq(naturalDisasterOrder.communeCode, communeCode))
      .groupBy(naturalDisasterOrder.typeCode)
      .orderBy(sql`${latest} DESC`, naturalDisasterOrder.typeCode);
  }
}
