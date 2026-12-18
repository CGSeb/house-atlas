import type {
  DwellingBuildingDetails,
  DwellingPermit,
} from '@house-atlas/shared';
import {
  BrickWall,
  Building2,
  Clock,
  DoorOpen,
  House,
  Layers,
  Ruler,
  Warehouse,
} from 'lucide-react';
import { Callout } from '@/components/callout';
import { CardGroup } from '@/components/card-group';
import { FactCard } from '@/components/fact-card';
import { heightLabel } from '@/lib/building-height';
import { MISSING } from '@/lib/missing-data';
import {
  MISSING_BUILDING,
  attachedBuildingsLabel,
  dwellingsLabel,
  levelsLabel,
  roofMaterialsLabel,
  usageLabel,
  wallMaterialsLabel,
} from '../_lib/building-format';
import type { BlockSource } from '../_lib/sheet-sources';
import { PermitsGroup } from './building-permits';
import { SocialHousingGroup } from './building-social-housing';
import { SheetBlock } from './sheet-block';

interface BuildingBlockProps {
  rnbId: string | null;
  details: DwellingBuildingDetails | null;
  permits: DwellingPermit[];
  parcelCount: number;
  source: BlockSource;
}

function BuildingIdentity({
  rnbId,
  groupBuildingCount,
}: {
  rnbId: string;
  groupBuildingCount: number;
}) {
  const identifier = (
    <span className="text-muted">Identifiant RNB {rnbId}</span>
  );
  if (groupBuildingCount <= 1) return <p>{identifier}</p>;
  return (
    <Callout icon={Building2} tone="building">
      <p>{attachedBuildingsLabel(groupBuildingCount)}</p>
      <p className="text-sm">{identifier}</p>
    </Callout>
  );
}

function BuildingCards({ details }: { details: DwellingBuildingDetails }) {
  return (
    <>
      <CardGroup title="Construction" tone="building">
        <FactCard
          icon={House}
          tone="building"
          label="Usage"
          value={usageLabel(details.usage)}
        />
        <FactCard
          icon={Clock}
          tone="building"
          label="Année de construction"
          value={details.constructionYear ?? MISSING.year}
          detail="Selon les fichiers fonciers"
        />
        <FactCard
          icon={BrickWall}
          tone="building"
          label="Murs"
          value={wallMaterialsLabel(details.wallMaterials)}
        />
        <FactCard
          icon={Warehouse}
          tone="building"
          label="Toit"
          value={roofMaterialsLabel(details.roofMaterials)}
        />
      </CardGroup>
      <CardGroup title="Dimensions" tone="building">
        <FactCard
          icon={Layers}
          tone="building"
          label="Niveaux"
          value={levelsLabel(details.levelCount)}
        />
        <FactCard
          icon={Ruler}
          tone="building"
          label="Hauteur"
          value={heightLabel(details.height)}
        />
        <FactCard
          icon={DoorOpen}
          tone="building"
          label="Logements"
          value={dwellingsLabel(details.dwellingCount)}
        />
      </CardGroup>
    </>
  );
}

function BuildingContent({
  rnbId,
  details,
}: Pick<BuildingBlockProps, 'rnbId' | 'details'>) {
  if (rnbId === null) return <p>{MISSING.building}</p>;
  if (details === null) {
    return (
      <>
        <BuildingIdentity rnbId={rnbId} groupBuildingCount={1} />
        <p className="mt-2">{MISSING_BUILDING.bdnb}</p>
      </>
    );
  }
  return (
    <>
      <BuildingIdentity
        rnbId={rnbId}
        groupBuildingCount={details.groupBuildingCount}
      />
      <div className="mt-4 space-y-5">
        <BuildingCards details={details} />
        <SocialHousingGroup details={details} />
      </div>
    </>
  );
}

export function BuildingBlock({
  rnbId,
  details,
  permits,
  parcelCount,
  source,
}: BuildingBlockProps) {
  return (
    <SheetBlock title="Bâtiment" source={source}>
      <BuildingContent rnbId={rnbId} details={details} />
      <div className="mt-5">
        <PermitsGroup permits={permits} parcelCount={parcelCount} />
      </div>
    </SheetBlock>
  );
}
