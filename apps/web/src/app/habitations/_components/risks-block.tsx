import type { AddressRisks, AddressSuggestion } from '@house-atlas/shared';
import { DrawingColumns } from '@/components/drawing-columns';
import { DrawingLegends } from '@/components/drawing-legends';
import { SHEET_FRAME } from '@/lib/sheet-column';
import { useMediaQuery } from '@/lib/use-media-query';
import {
  communePlace,
  risksColumns,
  warningAndLink,
} from '../_lib/risk-labels';
import type { BlockSource } from '../_lib/sheet-sources';
import type { RisksState } from '../_lib/use-address-risks';
import { risksScene } from './risks-scene';
import { SheetBlock } from './sheet-block';

interface RisksBlockProps {
  address: AddressSuggestion;
  source: BlockSource;
  state: RisksState;
  building: 'house' | 'building';
  irisName: string | null;
}

type RisksPartsProps = Omit<RisksBlockProps, 'source' | 'state'> & {
  risks: AddressRisks;
};

function RisksParts({ address, risks, building, irisName }: RisksPartsProps) {
  const wide = useMediaQuery('(min-width: 960px)');
  const { drawing, items } = risksScene({ risks, home: building });
  return (
    <>
      <DrawingLegends
        drawing={drawing}
        items={items}
        openingId="clay"
        numbered
      />
      <DrawingColumns
        columns={risksColumns(
          risks,
          address,
          communePlace(address, irisName),
          wide,
        )}
        note={wide ? null : warningAndLink(address, risks.communeCode)}
      />
    </>
  );
}

function RisksContent({
  state,
  address,
  building,
  irisName,
}: Omit<RisksBlockProps, 'source'>) {
  switch (state.status) {
    case 'loading':
      return (
        <output className={`${SHEET_FRAME} block py-4 text-muted`}>
          Chargement des risques…
        </output>
      );
    case 'error':
      return (
        <p className={`${SHEET_FRAME} py-4`}>
          Les risques de cette adresse sont indisponibles pour le moment.
        </p>
      );
    case 'ready':
      return (
        <RisksParts
          address={address}
          risks={state.risks}
          building={building}
          irisName={irisName}
        />
      );
  }
}

export function RisksBlock({
  address,
  source,
  state,
  building,
  irisName,
}: RisksBlockProps) {
  return (
    <SheetBlock edgeToEdge title="Risques" source={source}>
      <RisksContent
        address={address}
        state={state}
        building={building}
        irisName={irisName}
      />
    </SheetBlock>
  );
}
