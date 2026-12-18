'use client';

import type { Dwelling } from '@house-atlas/shared';
import type { ReactNode } from 'react';
import { DwellingSummary } from '@/components/dwelling-summary';
import { SheetHeader } from '@/components/sheet-header';
import { SheetLayout } from '@/components/sheet-layout';
import { SituationMap } from './situation-map';
import { type SheetBlockKey, blockSource } from '../_lib/sheet-sources';
import {
  type SheetBlockId,
  sheetEntries,
  climateTile,
  constructionFigure,
  dwellingFigure,
  energyTile,
  sheetAlerts,
  sheetCrumbs,
  summaryLine,
  transportFigure,
} from '../_lib/sheet-summary';
import { type RisksState, useAddressRisks } from '../_lib/use-address-risks';
import {
  type NearbyServicesState,
  useNearbyServices,
} from '../_lib/use-nearby-services';
import { BuildingBlock } from './building-block';
import { CondominiumBlock } from './condominium-block';
import { DiagnosisBlock } from './diagnosis-block';
import { ReferencesBlock } from './dwelling-blocks';
import { NearbyServicesBlock } from './nearby-services-block';
import { NeighbourhoodBlock } from './neighbourhood-block';
import { RenovationBlock } from './renovation-block';
import { RisksBlock } from './risks-block';

interface SheetStates {
  dwelling: Dwelling;
  risks: RisksState;
  services: NearbyServicesState;
}

function Summary({ dwelling, risks, services }: SheetStates) {
  return (
    <DwellingSummary
      alerts={sheetAlerts(
        dwelling,
        risks.status === 'ready' ? risks.risks : null,
      )}
      energy={energyTile(dwelling)}
      climate={climateTile(dwelling)}
      figures={[
        dwellingFigure(dwelling),
        constructionFigure(dwelling),
        transportFigure(services),
      ]}
    />
  );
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
        source={source('renovation')}
      />
    ),
    copropriete: (
      <CondominiumBlock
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
}: SheetStates): Record<SheetBlockId, ReactNode> {
  const { address } = dwelling;
  const source = sourceOf(dwelling);
  return {
    ...buildingBlocks(dwelling),
    services: (
      <NearbyServicesBlock
        internet={dwelling.internet}
        state={services}
        source={source('services')}
      />
    ),
    risques: (
      <RisksBlock address={address} state={risks} source={source('risks')} />
    ),
    quartier:
      dwelling.iris === null ? null : (
        <NeighbourhoodBlock
          iris={dwelling.iris}
          source={source('neighbourhood')}
        />
      ),
    references: (
      <ReferencesBlock dwelling={dwelling} source={source('references')} />
    ),
  };
}

export function DwellingSheet({ dwelling }: { dwelling: Dwelling }) {
  const { address } = dwelling;
  const states: SheetStates = {
    dwelling,
    risks: useAddressRisks(address.id),
    services: useNearbyServices(address.id),
  };
  const panels = blocks(states);
  return (
    <SheetLayout
      header={
        <SheetHeader
          title={address.label}
          summary={summaryLine(dwelling)}
          crumbs={sheetCrumbs(dwelling)}
          position={address}
        />
      }
      summary={<Summary {...states} />}
      map={
        <SituationMap
          longitude={address.longitude}
          latitude={address.latitude}
          rnbId={address.rnbId}
        />
      }
      tabs={sheetEntries(dwelling).map((entry) => ({
        ...entry,
        panel: panels[entry.id],
      }))}
    />
  );
}
