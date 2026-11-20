import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
  type NearbyServices,
  type NearbyStop,
  TransitLineSchema,
} from '@house-atlas/shared';
import { type AnyColumn, type SQL, and, asc, eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { z } from 'zod';
import { address, amenity, school, transitStop } from '../db/schema.js';
import {
  AmenityCandidateSchema,
  SERVICE_RADIUS_METERS,
  nearbyAmenities,
} from './nearby-amenities.js';

const SEARCH_BOX_DEGREES = 0.1;

const RAIL_MODES = ['metro', 'tram'] as const;

const LinesSchema = z.array(TransitLineSchema);

@Injectable()
export class NearbyServicesService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async findOne(addressId: string): Promise<NearbyServices> {
    const [found] = await this.db
      .select({ id: address.id })
      .from(address)
      .where(eq(address.id, addressId));
    if (found === undefined) {
      throw new NotFoundException(`No address ${addressId}`);
    }
    const origin = sql`(SELECT ${address.geom}::geography FROM ${address} WHERE ${address.id} = ${addressId})`;
    const [candidates, stop, station] = await Promise.all([
      this.amenityCandidates(origin),
      this.nearestStop(origin),
      this.nearestStop(origin, this.servesRail()),
    ]);
    return { amenities: nearbyAmenities(candidates), stop, station };
  }

  private async amenityCandidates(origin: SQL) {
    const [amenities, schools] = await Promise.all([
      this.db
        .select({
          service: amenity.service,
          name: amenity.name,
          sector: sql<string | null>`NULL`,
          distance: distanceFrom(origin, amenity.geom),
        })
        .from(amenity)
        .where(withinRadius(origin, amenity.geom)),
      this.db
        .select({
          service: school.service,
          name: school.name,
          sector: school.sector,
          distance: distanceFrom(origin, school.geom),
        })
        .from(school)
        .where(withinRadius(origin, school.geom)),
    ]);
    return z.array(AmenityCandidateSchema).parse([...amenities, ...schools]);
  }

  private servesRail(): SQL {
    const modes = RAIL_MODES.map(
      (mode) =>
        sql`${transitStop.lines} @> ${JSON.stringify([{ mode }])}::jsonb`,
    );
    return sql`(${sql.join(modes, sql` OR `)})`;
  }

  private async nearestStop(
    origin: SQL,
    filter?: SQL,
  ): Promise<NearbyStop | null> {
    const distance = distanceFrom(origin, transitStop.geom);
    const [nearest] = await this.db
      .select({
        id: transitStop.id,
        name: transitStop.name,
        distance,
        lines: transitStop.lines,
      })
      .from(transitStop)
      .where(
        and(
          withinRadius(origin, transitStop.geom),
          sql`${distance} < ${SERVICE_RADIUS_METERS}`,
          filter,
        ),
      )
      .orderBy(distance, asc(transitStop.id))
      .limit(1);
    if (nearest === undefined) return null;
    return { ...nearest, lines: LinesSchema.parse(nearest.lines) };
  }
}

function distanceFrom(origin: SQL, geom: AnyColumn): SQL<number> {
  return sql<number>`ST_Distance(${geom}::geography, ${origin}, false)`.mapWith(
    Number,
  );
}

function withinRadius(origin: SQL, geom: AnyColumn): SQL {
  return sql`${geom} && ST_Expand(${origin}::geometry, ${SEARCH_BOX_DEGREES}) AND ST_DWithin(${geom}::geography, ${origin}, ${SERVICE_RADIUS_METERS}, false)`;
}
