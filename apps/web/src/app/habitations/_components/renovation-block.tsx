import type {
  DwellingBuildingDetails,
  RenewablePotential,
} from '@house-atlas/shared';
import { ArrowDownToLine, Building2, Droplets, Sun } from 'lucide-react';
import type { ReactNode } from 'react';
import { Callout } from '@/components/callout';
import { CardGroup } from '@/components/card-group';
import { FactCard } from '@/components/fact-card';
import { MISSING } from '@/lib/missing-data';
import {
  MISSING_BUILDING,
  attachedBuildingsLabel,
} from '../_lib/building-format';
import {
  MISSING_RENEWABLE,
  aquiferDetailLines,
  minorGeothermalLabel,
  verdictLabel,
} from '../_lib/renovation-format';
import type { BlockSource } from '../_lib/sheet-sources';
import { SheetBlock } from './sheet-block';

interface RenovationBlockProps {
  rnbId: string | null;
  details: DwellingBuildingDetails | null;
  source: BlockSource;
}

function detailLines(lines: (string | null)[]): { detail?: ReactNode } {
  const shown = lines.filter((line) => line !== null);
  if (shown.length === 0) return {};
  return {
    detail: shown.map((line) => (
      <span key={line} className="block">
        {line}
      </span>
    )),
  };
}

function RenewableCards({ potential }: { potential: RenewablePotential }) {
  const { solarThermal, probeGeothermal, aquiferGeothermal } = potential;
  return (
    <CardGroup title="Énergies renouvelables" tone="energy">
      <FactCard
        icon={Sun}
        tone="energy"
        label="Solaire thermique"
        value={verdictLabel(solarThermal.verdict)}
        detail="Capteurs en toiture pour l’eau chaude"
      />
      <FactCard
        icon={ArrowDownToLine}
        tone="energy"
        label="Géothermie sur sondes"
        value={verdictLabel(probeGeothermal.verdict)}
        {...detailLines([
          minorGeothermalLabel(probeGeothermal.minorGeothermal),
        ])}
      />
      <FactCard
        icon={Droplets}
        tone="energy"
        label="Géothermie sur nappe"
        value={verdictLabel(aquiferGeothermal.verdict)}
        {...detailLines(aquiferDetailLines(aquiferGeothermal))}
      />
    </CardGroup>
  );
}

function RenewablePotentialContent({
  groupBuildingCount,
  potential,
}: {
  groupBuildingCount: number;
  potential: RenewablePotential;
}) {
  return (
    <div className="space-y-4">
      {groupBuildingCount > 1 ? (
        <Callout icon={Building2} tone="energy">
          <p>{attachedBuildingsLabel(groupBuildingCount)}</p>
        </Callout>
      ) : null}
      <RenewableCards potential={potential} />
      <p className="text-muted">
        Une première indication, calculée pour chaque bâtiment à partir de
        données nationales : elle ne remplace pas l’étude d’un professionnel.
      </p>
    </div>
  );
}

function RenovationContent({
  rnbId,
  details,
}: Omit<RenovationBlockProps, 'source'>) {
  if (rnbId === null) return <p>{MISSING.building}</p>;
  if (details === null) return <p>{MISSING_BUILDING.bdnb}</p>;
  const potential = details.renewablePotential;
  if (potential === null) return <p>{MISSING_RENEWABLE}</p>;
  return (
    <RenewablePotentialContent
      groupBuildingCount={details.groupBuildingCount}
      potential={potential}
    />
  );
}

export function RenovationBlock({
  rnbId,
  details,
  source,
}: RenovationBlockProps) {
  return (
    <SheetBlock title="Rénovation" source={source}>
      <RenovationContent rnbId={rnbId} details={details} />
    </SheetBlock>
  );
}
