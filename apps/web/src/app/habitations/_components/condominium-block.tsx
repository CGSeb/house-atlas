import type { DwellingCondominium } from '@house-atlas/shared';
import { DrawingColumns } from '@/components/drawing-columns';
import { DrawingLegends } from '@/components/drawing-legends';
import { MISSING } from '@/lib/missing-data';
import { SHEET_COLUMN } from '@/lib/sheet-column';
import {
  MISSING_BUILDING,
  periodLabel,
  totalLotsLabel,
} from '../_lib/building-format';
import type { BlockSource } from '../_lib/sheet-sources';
import { condominiumScene, REGISTRY_RULE } from './condominium-scene';
import { SheetBlock } from './sheet-block';

interface CondominiumBlockProps {
  rnbId: string | null;
  hasDetails: boolean;
  collective: boolean;
  condominium: DwellingCondominium | null;
  source: BlockSource;
}

function columns(data: DwellingCondominium) {
  return [
    {
      key: 'identity',
      title: 'Identité',
      body: {
        rows: [
          { label: 'Nom d’usage', value: data.name ?? MISSING_BUILDING.name },
          { label: 'Numéro d’immatriculation', value: data.id },
        ],
      },
    },
    {
      key: 'numbers',
      title: 'En chiffres',
      body: {
        rows: [
          { label: 'Lots, au total', value: totalLotsLabel(data.lotCount) },
          {
            label: 'Période de construction',
            value: periodLabel(data.constructionPeriod),
          },
        ],
      },
    },
    { key: 'registry', title: 'Le registre', body: { text: REGISTRY_RULE } },
  ];
}

export function CondominiumBlock({
  rnbId,
  hasDetails,
  collective,
  condominium,
  source,
}: CondominiumBlockProps) {
  return (
    <SheetBlock title="Copropriété" source={source} edgeToEdge>
      {rnbId === null || !hasDetails ? (
        <p className={`${SHEET_COLUMN} py-4`}>
          {rnbId === null ? MISSING.building : MISSING_BUILDING.bdnb}
        </p>
      ) : (
        <>
          <DrawingLegends
            {...condominiumScene(condominium, collective)}
            numbered
          />
          {condominium !== null && (
            <DrawingColumns columns={columns(condominium)} />
          )}
        </>
      )}
    </SheetBlock>
  );
}
