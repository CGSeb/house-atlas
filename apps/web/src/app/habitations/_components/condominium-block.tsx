import type { DwellingCondominium } from '@house-atlas/shared';
import {
  Building2,
  CalendarDays,
  FileText,
  KeyRound,
  Users,
} from 'lucide-react';
import { CardGroup } from '@/components/card-group';
import { FactCard } from '@/components/fact-card';
import { MISSING } from '@/lib/missing-data';
import {
  MISSING_BUILDING,
  lotsLabel,
  managerTypeLabel,
  mandateLabel,
  periodLabel,
} from '../_lib/building-format';
import type { BlockSource } from '../_lib/sheet-sources';
import { SheetBlock } from './sheet-block';

interface CondominiumBlockProps {
  rnbId: string | null;
  condominium: DwellingCondominium | null;
  source: BlockSource;
}

function CondominiumCards({
  condominium,
}: {
  condominium: DwellingCondominium;
}) {
  return (
    <CardGroup tone="building">
      <FactCard
        icon={Building2}
        tone="building"
        label="Nom"
        value={condominium.name ?? MISSING_BUILDING.name}
        detail={`Numéro d’immatriculation ${condominium.id}`}
      />
      <FactCard
        icon={KeyRound}
        tone="building"
        label="Lots"
        value={lotsLabel(condominium)}
      />
      <FactCard
        icon={CalendarDays}
        tone="building"
        label="Période de construction"
        value={periodLabel(condominium.constructionPeriod)}
      />
      <FactCard
        icon={Users}
        tone="building"
        label="Syndic"
        value={managerTypeLabel(condominium.managerType)}
      />
      <FactCard
        icon={FileText}
        tone="building"
        label="Mandat"
        value={mandateLabel(condominium.mandate)}
      />
    </CardGroup>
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
      <p className="mb-4 text-muted">
        Toute copropriété qui compte des logements doit être immatriculée au
        registre national des copropriétés.
      </p>
      {condominium === null ? (
        <p>{condominiumAbsence(rnbId)}</p>
      ) : (
        <CondominiumCards condominium={condominium} />
      )}
    </SheetBlock>
  );
}
