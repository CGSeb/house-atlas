import type {
  BuildingElectricity as Electricity,
  DwellingBuildingDetails,
} from '@house-atlas/shared';
import { Building2, Gauge, PlugZap } from 'lucide-react';
import { Callout } from '@/components/callout';
import { CardGroup } from '@/components/card-group';
import { FactCard } from '@/components/fact-card';
import { CARD_TONES } from '@/lib/card-tones';
import { formatWholeNumber } from '@/lib/count-format';
import { MISSING } from '@/lib/missing-data';
import {
  MISSING_BUILDING,
  attachedBuildingsLabel,
} from '../_lib/building-format';
import {
  ELECTRICITY_NOTES,
  MISSING_ELECTRICITY,
  estimateDetail,
  kilowattHoursLabel,
  latestFirst,
  meteredDetail,
  perDwellingLabel,
} from '../_lib/electricity-format';

type ElectricityYear = Electricity['years'][number];

interface BuildingElectricityProps {
  rnbId: string | null;
  details: DwellingBuildingDetails | null;
}

function YearTable({ years }: { years: ElectricityYear[] }) {
  return (
    <table className="w-full border-collapse text-left">
      <caption className="mb-1 text-left text-xs font-semibold text-muted">
        Par année
      </caption>
      <thead className="text-xs text-muted">
        <tr>
          <th scope="col" className="py-0.5 font-normal">
            Année
          </th>
          <th scope="col" className="py-0.5 text-right font-normal">
            Par logement
          </th>
          <th scope="col" className="py-0.5 text-right font-normal">
            Compteurs
          </th>
        </tr>
      </thead>
      <tbody>
        {years.map(({ year, perDwelling, meterCount }) => (
          <tr key={year} className="border-t border-border">
            <th scope="row" className="py-0.5 font-normal tabular-nums">
              {year}
            </th>
            <td className="py-0.5 text-right tabular-nums">
              {kilowattHoursLabel(perDwelling)}
            </td>
            <td className="py-0.5 text-right tabular-nums">
              {formatWholeNumber(meterCount)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ElectricityCards({
  latest,
  estimate,
}: {
  latest: ElectricityYear;
  estimate: Electricity['diagnosisEstimate'];
}) {
  return (
    <CardGroup tone="energy">
      <FactCard
        icon={PlugZap}
        tone="energy"
        label="Consommation réelle"
        value={perDwellingLabel(latest.perDwelling)}
        detail={meteredDetail(latest)}
      />
      {estimate === null ? null : (
        <FactCard
          icon={Gauge}
          tone="energy"
          label="Estimation des DPE"
          value={perDwellingLabel(estimate.perDwelling)}
          detail={estimateDetail(estimate.diagnosisCount)}
        />
      )}
    </CardGroup>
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
  if (latest === undefined) return <p>{MISSING_ELECTRICITY}</p>;
  const estimate = electricity.diagnosisEstimate;
  return (
    <div className="space-y-4">
      {groupBuildingCount > 1 ? (
        <Callout icon={Building2} tone="energy">
          <p>{attachedBuildingsLabel(groupBuildingCount)}</p>
        </Callout>
      ) : null}
      <ElectricityCards latest={latest} estimate={estimate} />
      <p className="text-muted">
        {estimate === null
          ? ELECTRICITY_NOTES.withoutEstimate
          : ELECTRICITY_NOTES.withEstimate}
      </p>
      {years.length > 1 ? <YearTable years={years} /> : null}
    </div>
  );
}

function ElectricityContent({ rnbId, details }: BuildingElectricityProps) {
  if (rnbId === null) return <p>{MISSING.building}</p>;
  if (details === null) return <p>{MISSING_BUILDING.bdnb}</p>;
  if (details.electricity === null) return <p>{MISSING_ELECTRICITY}</p>;
  return (
    <ElectricityFigures
      electricity={details.electricity}
      groupBuildingCount={details.groupBuildingCount}
    />
  );
}

export function BuildingElectricity(props: BuildingElectricityProps) {
  return (
    <div>
      <h3
        className={`mb-2 text-sm font-semibold tracking-wide uppercase ${CARD_TONES.energy.title}`}
      >
        Électricité réellement consommée
      </h3>
      <ElectricityContent {...props} />
    </div>
  );
}
