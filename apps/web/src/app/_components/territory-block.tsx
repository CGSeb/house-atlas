import { PilotTerritory } from '@/components/pilot-territory';
import { fetchTerritory } from '@/lib/fetch-territory';

export async function TerritoryBlock() {
  return <PilotTerritory territory={await fetchTerritory()} />;
}
