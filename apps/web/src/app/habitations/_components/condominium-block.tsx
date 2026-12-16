import type { DwellingCondominium } from '@house-atlas/shared';
import { MISSING } from '@/lib/missing-data';
import {
  MISSING_BUILDING,
  lotsLabel,
  managerTypeLabel,
  mandateLabel,
  periodLabel,
} from '../_lib/building-format';
import type { BlockSource } from '../_lib/sheet-sources';
import { Facts, SheetBlock } from './sheet-block';

interface CondominiumBlockProps {
  rnbId: string | null;
  condominium: DwellingCondominium | null;
  source: BlockSource;
}

function CondominiumFacts({
  condominium,
}: {
  condominium: DwellingCondominium;
}) {
  return (
    <Facts
      facts={[
        ['Nom', condominium.name ?? MISSING_BUILDING.name],
        ['Numéro d’immatriculation', condominium.id],
        ['Lots', lotsLabel(condominium)],
        [
          'Période de construction',
          periodLabel(condominium.constructionPeriod),
        ],
        ['Syndic', managerTypeLabel(condominium.managerType)],
        ['Mandat', mandateLabel(condominium.mandate)],
      ]}
    />
  );
}

function condominiumAbsence(rnbId: string | null): string {
  return rnbId === null
    ? MISSING.building
    : 'Aucune copropriété immatriculée n’est rattachée à ce bâtiment.';
}

export function CondominiumBlock({
  rnbId,
  condominium,
  source,
}: CondominiumBlockProps) {
  return (
    <SheetBlock id="copropriete" title="Copropriété" source={source}>
      <p className="mb-2 text-muted">
        Toute copropriété qui compte des logements doit être immatriculée au
        registre national des copropriétés.
      </p>
      {condominium === null ? (
        <p>{condominiumAbsence(rnbId)}</p>
      ) : (
        <CondominiumFacts condominium={condominium} />
      )}
    </SheetBlock>
  );
}
