'use client';

import type { Dwelling } from '@house-atlas/shared';
import { DwellingSummary } from '@/components/dwelling-summary';
import { SheetHeader } from '@/components/sheet-header';
import { SheetLayout } from '@/components/sheet-layout';
import { SituationMap } from './situation-map';
import { type SheetBlockKey, blockSource } from '../_lib/sheet-sources';
import {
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
import { RisksBlock } from './risks-block';

interface SheetStates {
  dwelling: Dwelling;
  risks: RisksState;
  services: NearbyServicesState;
}

function Summary({ dwelling, risks, services }: SheetStates) {
  const { diagnosis } = dwelling;
  return (
    <DwellingSummary
      alerts={sheetAlerts(
        diagnosis,
        risks.status === 'ready' ? risks.risks : null,
      )}
      energy={energyTile(diagnosis)}
      climate={climateTile(diagnosis)}
      figures={[
        dwellingFigure(diagnosis),
        constructionFigure(dwelling),
        transportFigure(services),
      ]}
    />
  );
}

function Blocks({ dwelling, risks, services }: SheetStates) {
  const { address } = dwelling;
  const source = (block: SheetBlockKey) =>
    blockSource(dwelling.retrievedOn, block);
  return (
    <>
      <DiagnosisBlock
        diagnosis={dwelling.diagnosis}
        constructionYear={dwelling.constructionYear}
        source={source('energy')}
      />
      <BuildingBlock
        rnbId={address.rnbId}
        details={dwelling.buildingDetails}
        source={source('building')}
      />
      <CondominiumBlock
        rnbId={address.rnbId}
        condominium={dwelling.condominium}
        source={source('condominium')}
      />
      <NearbyServicesBlock state={services} source={source('services')} />
      <RisksBlock address={address} state={risks} source={source('risks')} />
      {dwelling.iris === null ? null : (
        <NeighbourhoodBlock
          iris={dwelling.iris}
          source={source('neighbourhood')}
        />
      )}
      <ReferencesBlock dwelling={dwelling} source={source('references')} />
    </>
  );
}

export function DwellingSheet({ dwelling }: { dwelling: Dwelling }) {
  const { address } = dwelling;
  const states: SheetStates = {
    dwelling,
    risks: useAddressRisks(address.id),
    services: useNearbyServices(address.id),
  };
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
      entries={sheetEntries(dwelling)}
    >
      <Blocks {...states} />
    </SheetLayout>
  );
}
