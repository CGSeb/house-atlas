import type {
  DwellingBuildingDetails,
  DwellingPermit,
} from '@house-atlas/shared';
import {
  DrawingColumns,
  type DrawingColumn,
} from '@/components/drawing-columns';
import { DrawingRows } from '@/components/drawing-rows';
import { MISSING } from '@/lib/missing-data';
import { SHEET_COLUMN } from '@/lib/sheet-column';
import {
  MISSING_BUILDING,
  attachedBuildingsLabel,
  usageLabel,
} from '../_lib/building-format';
import { capitalized, type FacadeData } from '../_lib/building-legends';
import type { BlockSource } from '../_lib/sheet-sources';
import {
  SOCIAL_HOUSING,
  accessibilityLabel,
  socialDwellingsDetail,
  socialDwellingsLabel,
} from '../_lib/social-housing-format';
import { BuildingDrawing } from './building-drawing';
import { PermitsGroup } from './building-permits';
import { SheetBlock } from './sheet-block';

interface BuildingBlockProps {
  rnbId: string | null;
  details: DwellingBuildingDetails | null;
  permits: DwellingPermit[];
  parcelCount: number;
  source: BlockSource;
  kind?: FacadeData['kind'];
}

function socialHousingBody({
  socialHousing,
  dwellingCount,
}: DwellingBuildingDetails) {
  if (!socialHousing) return SOCIAL_HOUSING.missing;
  const count = socialHousing.dwellingCount;
  return (
    <>
      <DrawingRows
        rows={[
          {
            label: 'Nombre',
            value: socialDwellingsLabel(count),
            detail: socialDwellingsDetail(count, dwellingCount) ?? undefined,
          },
          {
            label: 'Accessibilité',
            value: accessibilityLabel(socialHousing.hasAccessibleDwelling),
            detail: SOCIAL_HOUSING.accessibilityDetail,
          },
        ]}
      />
      <p className="text-sm text-muted">{SOCIAL_HOUSING.note}</p>
    </>
  );
}

function columns(
  details: DwellingBuildingDetails | null,
  rnbId: string,
): DrawingColumn[] {
  const identifier = {
    key: 'identifier',
    title: 'Identifiant',
    body: {
      rows: [{ label: 'Référentiel national des bâtiments', value: rnbId }],
    },
  };
  if (!details) return [identifier];
  return [
    {
      key: 'construction',
      title: 'Construction',
      body: {
        rows: [
          { label: 'Usage', value: capitalized(usageLabel(details.usage)) },
          {
            label: 'Année, selon les fichiers fonciers',
            value: details.constructionYear ?? MISSING.year,
          },
        ],
      },
    },
    {
      key: 'social',
      title: SOCIAL_HOUSING.title,
      body: { text: socialHousingBody(details) },
    },
    identifier,
  ];
}

function note(details: DwellingBuildingDetails | null) {
  if (!details) return <p>{MISSING_BUILDING.bdnb}</p>;
  if (details.groupBuildingCount <= 1) return undefined;
  return (
    <p>
      <strong>{attachedBuildingsLabel(details.groupBuildingCount)}</strong> La
      hauteur est celle du bâtiment de l’adresse.
    </p>
  );
}

export function BuildingBlock({
  rnbId,
  details,
  permits,
  parcelCount,
  source,
  kind = 'house',
}: BuildingBlockProps) {
  return (
    <div className="bg-surface-raised pb-4">
      <SheetBlock title="Bâtiment" source={source} edgeToEdge>
        {rnbId && details ? (
          <BuildingDrawing {...{ details, kind, permits, parcelCount }} />
        ) : null}
        <div className="text-base">
          {rnbId === null ? (
            <p className={`${SHEET_COLUMN} py-6`}>{MISSING.building}</p>
          ) : (
            <DrawingColumns
              columns={columns(details, rnbId)}
              note={note(details)}
            />
          )}
        </div>
        <div className={SHEET_COLUMN}>
          <PermitsGroup permits={permits} parcelCount={parcelCount} />
        </div>
      </SheetBlock>
    </div>
  );
}
