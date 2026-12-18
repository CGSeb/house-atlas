import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { BuildingElectricity } from '@house-atlas/shared';
import { and, desc, eq, inArray, isNull, or, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  type ElectricityDiagnosisRow,
  diagnosisEstimate,
  electricityYear,
} from './building-electricity.js';
import {
  buildingAddress,
  buildingCharacteristics,
  buildingElectricity,
  energyDiagnosis,
} from '../db/schema.js';

const DIAGNOSIS_COLUMNS = {
  id: energyDiagnosis.id,
  issuedOn: energyDiagnosis.issuedOn,
  energyLabel: energyDiagnosis.energyLabel,
  livingArea: energyDiagnosis.livingArea,
  buildingType: energyDiagnosis.buildingType,
  buildingDiagnosisId: energyDiagnosis.buildingDiagnosisId,
  isNew: energyDiagnosis.isNew,
  heatingEnergy: energyDiagnosis.heatingEnergy,
  heatingSystem: energyDiagnosis.heatingSystem,
  hotWaterEnergy: energyDiagnosis.hotWaterEnergy,
  finalEnergy: energyDiagnosis.finalEnergy,
};

@Injectable()
export class BuildingElectricityService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async find(groupId: string): Promise<BuildingElectricity | null> {
    const years = await this.db
      .select({
        year: buildingElectricity.year,
        meterCount: buildingElectricity.meterCount,
        consumption: buildingElectricity.consumption,
      })
      .from(buildingElectricity)
      .where(eq(buildingElectricity.groupId, groupId))
      .orderBy(desc(buildingElectricity.year));
    if (years.length === 0) return null;
    return {
      years: years.map(electricityYear),
      diagnosisEstimate: diagnosisEstimate(await this.diagnoses(groupId)),
    };
  }

  private diagnoses(groupId: string): Promise<ElectricityDiagnosisRow[]> {
    const groupBuildings = this.db
      .select({ rnbId: buildingCharacteristics.rnbId })
      .from(buildingCharacteristics)
      .where(eq(buildingCharacteristics.groupId, groupId));
    const groupAddresses = this.db
      .select({ addressId: buildingAddress.addressId })
      .from(buildingAddress)
      .innerJoin(
        buildingCharacteristics,
        eq(buildingCharacteristics.rnbId, buildingAddress.rnbId),
      )
      .where(
        inArray(
          buildingAddress.addressId,
          this.db
            .select({ addressId: buildingAddress.addressId })
            .from(buildingAddress)
            .where(inArray(buildingAddress.rnbId, groupBuildings)),
        ),
      )
      .groupBy(buildingAddress.addressId)
      .having(sql`bool_and(${buildingCharacteristics.groupId} = ${groupId})`);
    return this.db
      .select(DIAGNOSIS_COLUMNS)
      .from(energyDiagnosis)
      .where(
        or(
          inArray(energyDiagnosis.rnbId, groupBuildings),
          and(
            isNull(energyDiagnosis.rnbId),
            inArray(energyDiagnosis.addressId, groupAddresses),
          ),
        ),
      );
  }
}
