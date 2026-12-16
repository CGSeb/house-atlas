import { PilotTerritory } from '@/components/pilot-territory';
import { fetchTerritory } from '@/lib/fetch-territory';
import { joinedPath } from '@/lib/zone-outline';
import { TerritoryBaseMap } from './territory-base-map';

export async function TerritoryBlock() {
  const territory = await fetchTerritory();
  const outline = territory?.outline ?? null;
  return (
    <PilotTerritory
      territory={territory}
      baseMap={
        outline === null ? null : (
          <TerritoryBaseMap path={joinedPath(outline.zones)} />
        )
      }
    />
  );
}
