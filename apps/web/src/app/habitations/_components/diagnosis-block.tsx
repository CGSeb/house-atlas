import type {
  DwellingBuildingDetails,
  DwellingCollective,
  DwellingDiagnosis,
} from '@house-atlas/shared';
import { MISSING } from '@/lib/missing-data';
import { hasCollectiveEnergy, scaleNotes } from '../_lib/collective-format';
import { describedDiagnosis } from '../_lib/diagnosis-details-format';
import { BUILDING_MARKER, scaleMarker } from '../_lib/energy-format';
import type { BlockSource } from '../_lib/sheet-sources';
import { BuildingElectricity } from './building-electricity';
import { DrawingLegends } from '@/components/drawing-legends';
import { SHEET_COLUMN } from '@/lib/sheet-column';
import { energyScene } from './energy-scene';
import { EnergyColumns, type EnergyTop } from './energy-columns';
import { collectiveRows, dwellingRows } from './energy-rows';
import { SheetBlock } from './sheet-block';

interface DiagnosisBlockProps {
  diagnosis: DwellingDiagnosis | null;
  collective?: DwellingCollective | null;
  constructionYear: number | null;
  rnbId: string | null;
  buildingDetails: DwellingBuildingDetails | null;
  source: BlockSource;
}

type EnergyProps = Omit<DiagnosisBlockProps, 'source'>;

function collectiveTop(
  collective: DwellingCollective,
  constructionYear: number | null,
): EnergyTop {
  const { buildingDiagnosis, apartmentLabels } = collective;
  return {
    energy: {
      label: buildingDiagnosis?.energyLabel ?? null,
      notes: scaleNotes(apartmentLabels.energy, 'Étiquette énergie'),
    },
    climate: {
      label: buildingDiagnosis?.climateLabel ?? null,
      notes: scaleNotes(apartmentLabels.climate, 'Étiquette climat'),
    },
    marker: BUILDING_MARKER,
    diagnosisRows: collectiveRows(collective, constructionYear),
  };
}

function energyTop({
  diagnosis,
  collective = null,
  constructionYear,
}: EnergyProps): EnergyTop | null {
  if (collective !== null && hasCollectiveEnergy(collective))
    return collectiveTop(collective, constructionYear);
  if (diagnosis === null) return null;
  return {
    energy: { label: diagnosis.energyLabel },
    climate: { label: diagnosis.climateLabel },
    marker: scaleMarker(diagnosis.buildingType),
    diagnosisRows: dwellingRows(diagnosis, constructionYear),
  };
}

function EnergyContent(props: EnergyProps) {
  const described = describedDiagnosis(
    props.diagnosis,
    props.collective ?? null,
  );
  const top = energyTop(props);
  return (
    <div className="space-y-5 bg-surface-raised">
      {top !== null && described !== null && (
        <DrawingLegends
          {...energyScene({
            details: described.details,
            collective: props.collective ?? null,
            buildingDetails: props.buildingDetails,
            letter: top.energy.label,
          })}
          numbered
        />
      )}
      {top === null ? (
        <p className={`${SHEET_COLUMN} py-4`}>{MISSING.diagnosis}</p>
      ) : (
        <EnergyColumns top={top} described={described} />
      )}
      <div className={SHEET_COLUMN}>
        <BuildingElectricity
          rnbId={props.rnbId}
          details={props.buildingDetails}
        />
      </div>
    </div>
  );
}

export function DiagnosisBlock({ source, ...content }: DiagnosisBlockProps) {
  return (
    <SheetBlock edgeToEdge title="Énergie" source={source}>
      <EnergyContent {...content} />
    </SheetBlock>
  );
}
