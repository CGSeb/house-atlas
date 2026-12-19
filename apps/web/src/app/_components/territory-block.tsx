import { TerritoryBand } from '@/components/territory-band';
import { fetchTerritory } from '@/lib/fetch-territory';

export async function TerritoryBlock() {
  return <TerritoryBand territory={await fetchTerritory()} />;
}
