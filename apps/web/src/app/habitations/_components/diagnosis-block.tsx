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
import { DiagnosisDetailsGroups } from './diagnosis-details';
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
    <div className="space-y-5">
      {top === null ? (
        <p>{MISSING.diagnosis}</p>
      ) : (
        <EnergyColumns top={top} described={described} />
      )}
      {top === null || described === null ? null : (
        <DiagnosisDetailsGroups details={described.details} />
      )}
      <BuildingElectricity
        rnbId={props.rnbId}
        details={props.buildingDetails}
      />
    </div>
  );
}

export function DiagnosisBlock({ source, ...content }: DiagnosisBlockProps) {
  return (
    <SheetBlock title="Énergie" source={source}>
      <EnergyContent {...content} />
    </SheetBlock>
  );
}
