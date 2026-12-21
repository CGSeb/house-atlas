'use client';

import type { Dwelling } from '@house-atlas/shared';
import type { ReactNode } from 'react';
import { AddressHeader } from '@/components/address-header';
import { streetOf } from '@/lib/address-label';
import { useOpenDwelling } from '@/lib/use-open-dwelling';
import { SheetLayout } from '@/components/sheet-layout';
import { type SheetBlockKey, blockSource } from '../_lib/sheet-sources';
import {
  type SheetBlockId,
  sheetEntries,
  summaryLine,
} from '../_lib/sheet-summary';
import { type RisksState, useAddressRisks } from '../_lib/use-address-risks';
import {
  type NearbyServicesState,
  useNearbyServices,
} from '../_lib/use-nearby-services';
import { BuildingBlock } from './building-block';
import { CondominiumBlock } from './condominium-block';
import { DiagnosisBlock } from './diagnosis-block';
import { NearbyServicesBlock } from './nearby-services-block';
import { NeighbourhoodBlock } from './neighbourhood-block';
import { ReferencesBlock } from './references-block';
import { RenovationBlock } from './renovation-block';
import { RisksBlock } from './risks-block';

import { OverviewBlock } from './overview-block';
import {
  useNeighbourhoodBlock,
  type NeighbourhoodBlockState,
} from '../_lib/use-neighbourhood-block';
interface SheetStates {
  neighbourhood: NeighbourhoodBlockState;
  dwelling: Dwelling;
  risks: RisksState;
  services: NearbyServicesState;
}

type BuildingBlockId = 'energie' | 'batiment' | 'renovation' | 'copropriete';

function sourceOf(dwelling: Dwelling) {
  return (block: SheetBlockKey) => blockSource(dwelling.retrievedOn, block);
}

function buildingBlocks(
  dwelling: Dwelling,
): Record<BuildingBlockId, ReactNode> {
  const { address } = dwelling;
  const source = sourceOf(dwelling);
  return {
    energie: (
      <DiagnosisBlock
        diagnosis={dwelling.diagnosis}
        collective={dwelling.collective}
        constructionYear={dwelling.constructionYear}
        rnbId={address.rnbId}
        buildingDetails={dwelling.buildingDetails}
        source={source('energy')}
      />
    ),
    batiment: (
      <BuildingBlock
        kind={dwelling.collective === null ? 'house' : 'building'}
        rnbId={address.rnbId}
        details={dwelling.buildingDetails}
        permits={dwelling.permits}
        parcelCount={dwelling.parcels.length}
        source={source('building')}
      />
    ),
    renovation: (
      <RenovationBlock
        rnbId={address.rnbId}
        details={dwelling.buildingDetails}
        building={dwelling.collective === null ? 'house' : 'building'}
        source={source('renovation')}
      />
    ),
    copropriete: (
      <CondominiumBlock
        collective={dwelling.collective !== null}
        hasDetails={dwelling.buildingDetails !== null}
        rnbId={address.rnbId}
        condominium={dwelling.condominium}
        source={source('condominium')}
      />
    ),
  };
}

function blocks({
  dwelling,
  risks,
  services,
  neighbourhood,
}: SheetStates): Record<SheetBlockId, ReactNode> {
  const { address } = dwelling;
  const source = sourceOf(dwelling);
  return {
    maison: (
      <OverviewBlock
        dwelling={dwelling}
        risks={risks}
        services={services}
        prices={neighbourhood.prices}
      />
    ),
    ...buildingBlocks(dwelling),
    services: (
      <NearbyServicesBlock
        internet={dwelling.internet}
        state={services}
        source={source('services')}
      />
    ),
    risques: (
      <RisksBlock
        address={address}
        state={risks}
        source={source('risks')}
        building={dwelling.collective === null ? 'house' : 'building'}
        irisName={dwelling.iris?.name ?? null}
      />
    ),
    quartier:
      dwelling.iris === null ? null : (
        <NeighbourhoodBlock
          iris={dwelling.iris}
          state={neighbourhood}
          source={source('neighbourhood')}
        />
      ),
    references: (
      <ReferencesBlock dwelling={dwelling} source={source('references')} />
    ),
  };
}

export function DwellingSheet({
  dwelling,
  banner,
}: {
  dwelling: Dwelling;
  banner?: ReactNode;
}) {
  const { address } = dwelling;
  const states: SheetStates = {
    dwelling,
    neighbourhood: useNeighbourhoodBlock(dwelling.iris?.code ?? null),
    risks: useAddressRisks(address.id),
    services: useNearbyServices(address.id),
  };
  const panels = blocks(states);
  return (
    <SheetLayout
      header={
        <>
          <AddressHeader
            address={streetOf(address.label)}
            summary={summaryLine(dwelling)}
            onSelectAddress={useOpenDwelling()}
            position={address}
          />
          {banner}
        </>
      }
      tabs={sheetEntries(dwelling).map((entry) => ({
        ...entry,
        edgeToEdge:
          entry.id === 'energie' ||
          entry.id === 'services' ||
          entry.id === 'maison' ||
          entry.id === 'references' ||
          entry.id === 'quartier' ||
          entry.id === 'batiment' ||
          entry.id === 'copropriete' ||
          entry.id === 'renovation',
        panel: panels[entry.id],
      }))}
    />
  );
}
