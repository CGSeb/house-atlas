import type { DwellingBuildingDetails } from '@house-atlas/shared';
import { DrawingColumns } from '@/components/drawing-columns';
import { DrawingLegends } from '@/components/drawing-legends';
import { MISSING } from '@/lib/missing-data';
import { SHEET_COLUMN } from '@/lib/sheet-column';
import { MISSING_BUILDING } from '../_lib/building-format';
import { renovationColumns } from '../_lib/renovation-legends';
import type { BlockSource } from '../_lib/sheet-sources';
import { renovationScene } from './renovation-drawing';
import { SheetBlock } from './sheet-block';

interface RenovationBlockProps {
  rnbId: string | null;
  details: DwellingBuildingDetails | null;
  building: 'house' | 'building';
  source: BlockSource;
}

type RenovationContentProps = Omit<RenovationBlockProps, 'source'>;

function MissingMessage({ message }: { message: string }) {
  return <p className={`${SHEET_COLUMN} py-4`}>{message}</p>;
}

function RenovationContent({
  rnbId,
  details,
  building,
}: RenovationContentProps) {
  if (rnbId === null) return <MissingMessage message={MISSING.building} />;
  if (details === null)
    return <MissingMessage message={MISSING_BUILDING.bdnb} />;
  return (
    <>
      <DrawingLegends {...renovationScene({ details, building })} numbered />
      <DrawingColumns columns={renovationColumns(details)} />
    </>
  );
}

export function RenovationBlock({
  rnbId,
  details,
  building,
  source,
}: RenovationBlockProps) {
  return (
    <SheetBlock edgeToEdge title="Rénovation" source={source}>
      <RenovationContent rnbId={rnbId} details={details} building={building} />
    </SheetBlock>
  );
}
