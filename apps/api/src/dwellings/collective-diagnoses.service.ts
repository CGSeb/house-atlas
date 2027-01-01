import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { DwellingCollective } from '@house-atlas/shared';
import { type SQL, and, eq, inArray, isNotNull } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  type DiagnosisRow,
  EMPTY_COLLECTIVE,
  type Scope,
  collective,
  isCollective,
  latestCampaign,
} from './collective.js';
import { DETAIL_COLUMNS } from './diagnosis-details.js';
import { buildingCharacteristics, energyDiagnosis } from '../db/schema.js';

const COLLECTIVE_HOUSING = 'Résidentiel collectif';

const COLUMNS = {
  id: energyDiagnosis.id,
  issuedOn: energyDiagnosis.issuedOn,
  energyLabel: energyDiagnosis.energyLabel,
  climateLabel: energyDiagnosis.climateLabel,
  buildingType: energyDiagnosis.buildingType,
  livingArea: energyDiagnosis.livingArea,
  isNew: energyDiagnosis.isNew,
  buildingDiagnosisId: energyDiagnosis.buildingDiagnosisId,
  detail: DETAIL_COLUMNS,
};

interface Retained {
  scope: Scope;
  rows: DiagnosisRow[];
}

@Injectable()
export class CollectiveDiagnosesService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async find(
    addressId: string,
    rnbId: string | null,
  ): Promise<DwellingCollective | null> {
    const { scope, rows } = await this.retained(addressId, rnbId);
    if (rows.length === 0) {
      return (await this.isCollectiveHousing(rnbId)) ? EMPTY_COLLECTIVE : null;
    }
    if (!isCollective(rows)) return null;
    const campaign = [...latestCampaign(rows)];
    const campaignBuildings =
      campaign.length === 0
        ? []
        : await this.diagnoses(
            and(
              inArray(energyDiagnosis.id, campaign),
              eq(energyDiagnosis.buildingType, 'immeuble'),
            ),
          );
    return collective(scope, rows, campaignBuildings);
  }

  private async retained(
    addressId: string,
    rnbId: string | null,
  ): Promise<Retained> {
    const ofAddress = await this.diagnoses(
      eq(energyDiagnosis.addressId, addressId),
    );
    if (ofAddress.length > 0 || rnbId === null) {
      return { scope: 'address', rows: ofAddress };
    }
    const ofBuilding = await this.diagnoses(
      and(
        eq(energyDiagnosis.rnbId, rnbId),
        isNotNull(energyDiagnosis.energyLabel),
      ),
    );
    return { scope: 'building', rows: ofBuilding };
  }

  private diagnoses(where: SQL | undefined): Promise<DiagnosisRow[]> {
    return this.db.select(COLUMNS).from(energyDiagnosis).where(where);
  }

  private async isCollectiveHousing(rnbId: string | null): Promise<boolean> {
    if (rnbId === null) return false;
    const [found] = await this.db
      .select({ usage: buildingCharacteristics.usage })
      .from(buildingCharacteristics)
      .where(eq(buildingCharacteristics.rnbId, rnbId))
      .limit(1);
    return found?.usage === COLLECTIVE_HOUSING;
  }
}
