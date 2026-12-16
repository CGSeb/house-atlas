import type { DwellingBuildingDetails } from '@house-atlas/shared';
import { MISSING } from '@/lib/missing-data';
import {
  MISSING_BUILDING,
  attachedBuildingsLabel,
  dwellingsLabel,
  heightLabel,
  levelsLabel,
  roofMaterialsLabel,
  usageLabel,
  wallMaterialsLabel,
} from '../_lib/building-format';
import type { BlockSource } from '../_lib/sheet-sources';
import { Facts, SheetBlock } from './sheet-block';

interface BuildingBlockProps {
  rnbId: string | null;
  details: DwellingBuildingDetails | null;
  source: BlockSource;
}

function BuildingDetails({ details }: { details: DwellingBuildingDetails }) {
  return (
    <>
      {details.groupBuildingCount > 1 ? (
        <p className="my-2">
          {attachedBuildingsLabel(details.groupBuildingCount)}
        </p>
      ) : null}
      <Facts
        facts={[
          ['Usage', usageLabel(details.usage)],
          [
            'Année de construction (fichiers fonciers)',
            details.constructionYear ?? MISSING.year,
          ],
          ['Murs', wallMaterialsLabel(details.wallMaterials)],
          ['Toit', roofMaterialsLabel(details.roofMaterials)],
          ['Niveaux', levelsLabel(details.levelCount)],
          ['Hauteur', heightLabel(details.height)],
          ['Logements', dwellingsLabel(details.dwellingCount)],
        ]}
      />
    </>
  );
}

export function BuildingBlock({ rnbId, details, source }: BuildingBlockProps) {
  return (
    <SheetBlock id="batiment" title="Bâtiment" source={source}>
      {rnbId === null ? (
        <p>{MISSING.building}</p>
      ) : (
        <>
          <Facts facts={[['Identifiant RNB', rnbId]]} />
          {details === null ? (
            <p className="mt-2">{MISSING_BUILDING.bdnb}</p>
          ) : (
            <BuildingDetails details={details} />
          )}
        </>
      )}
    </SheetBlock>
  );
}
