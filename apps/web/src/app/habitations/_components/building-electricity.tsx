import type {
  BuildingElectricity as Electricity,
  DwellingBuildingDetails,
} from '@house-atlas/shared';
import { Building2 } from 'lucide-react';
import { useId } from 'react';
import { Callout } from '@/components/callout';
import { MISSING } from '@/lib/missing-data';
import {
  MISSING_BUILDING,
  attachedBuildingsLabel,
} from '../_lib/building-format';
import {
  ELECTRICITY_NOTES,
  MISSING_ELECTRICITY,
  estimateDetail,
  estimateLabel,
  kilowattHoursLabel,
  latestFirst,
  meteredDetail,
} from '../_lib/electricity-format';
import { ElectricityYears } from './electricity-years';

type ElectricityYear = Electricity['years'][number];

interface BuildingElectricityProps {
  rnbId: string | null;
  details: DwellingBuildingDetails | null;
}

function Message({ children }: { children: string }) {
  return <p className="min-[960px]:col-span-2">{children}</p>;
}

function LatestFigure({ latest }: { latest: ElectricityYear }) {
  return (
    <div>
      <p className="text-key-figure leading-tight font-extrabold tabular-nums">
        {kilowattHoursLabel(latest.perDwelling)}
      </p>
      <p>{meteredDetail(latest)}</p>
    </div>
  );
}

function EstimateLine({
  estimate,
}: {
  estimate: NonNullable<Electricity['diagnosisEstimate']>;
}) {
  return (
    <div>
      <p className="font-semibold">{estimateLabel(estimate.perDwelling)}</p>
      <p className="text-muted">{estimateDetail(estimate.diagnosisCount)}</p>
    </div>
  );
}

function ElectricityFigures({
  electricity,
  groupBuildingCount,
}: {
  electricity: Electricity;
  groupBuildingCount: number;
}) {
  const years = latestFirst(electricity.years);
  const [latest] = years;
  if (latest === undefined) return <Message>{MISSING_ELECTRICITY}</Message>;
  const estimate = electricity.diagnosisEstimate;
  return (
    <>
      <div className="min-w-0 space-y-4">
        {groupBuildingCount > 1 ? (
          <Callout icon={Building2} tone="energy">
            <p>{attachedBuildingsLabel(groupBuildingCount)}</p>
          </Callout>
        ) : null}
        <LatestFigure latest={latest} />
        {estimate === null ? null : <EstimateLine estimate={estimate} />}
        <p className="text-muted">
          {estimate === null
            ? ELECTRICITY_NOTES.withoutEstimate
            : ELECTRICITY_NOTES.withEstimate}
        </p>
      </div>
      {years.length > 1 ? <ElectricityYears years={years} /> : null}
    </>
  );
}

function ElectricityContent({ rnbId, details }: BuildingElectricityProps) {
  if (rnbId === null) return <Message>{MISSING.building}</Message>;
  if (details === null) return <Message>{MISSING_BUILDING.bdnb}</Message>;
  if (details.electricity === null) {
    return <Message>{MISSING_ELECTRICITY}</Message>;
  }
  return (
    <ElectricityFigures
      electricity={details.electricity}
      groupBuildingCount={details.groupBuildingCount}
    />
  );
}

export function BuildingElectricity(props: BuildingElectricityProps) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="grid grid-cols-1 gap-x-12 gap-y-4 min-[960px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <h3
        id={titleId}
        className="text-section-title font-extrabold min-[960px]:col-span-2"
      >
        Électricité réellement consommée
      </h3>
      <ElectricityContent {...props} />
    </section>
  );
}
