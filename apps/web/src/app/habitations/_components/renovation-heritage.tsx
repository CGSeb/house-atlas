import type { BuildingHeritage } from '@house-atlas/shared';
import { Landmark, ScrollText } from 'lucide-react';
import { CardGroup } from '@/components/card-group';
import { FactCard } from '@/components/fact-card';
import {
  MISSING_HERITAGE,
  PLAN_HERITAGE,
  hasHeritageCards,
  heritageNotes,
  monumentDetail,
  monumentStatusLabel,
} from '../_lib/heritage-format';
import { MessageGroup } from './message-group';

const TITLE = 'Patrimoine';

function monumentCard(heritage: BuildingHeritage) {
  if (heritage.monumentStatus === null) return null;
  const detail = monumentDetail(heritage);
  return (
    <FactCard
      key="monument"
      icon={Landmark}
      tone="energy"
      label="Monuments historiques"
      value={monumentStatusLabel(heritage.monumentStatus)}
      {...(detail === null ? {} : { detail })}
    />
  );
}

export function HeritageGroup({
  heritage,
}: {
  heritage: BuildingHeritage | null;
}) {
  if (!hasHeritageCards(heritage)) {
    return <MessageGroup title={TITLE} message={MISSING_HERITAGE} />;
  }
  return (
    <div className="space-y-4">
      <CardGroup title={TITLE} tone="energy">
        {monumentCard(heritage)}
        {heritage.planHeritage ? (
          <FactCard
            key="plan"
            icon={ScrollText}
            tone="energy"
            label="Plan local d’urbanisme"
            value={PLAN_HERITAGE.value}
            detail={PLAN_HERITAGE.detail}
          />
        ) : null}
      </CardGroup>
      <div className="space-y-2">
        {heritageNotes(heritage).map((note) => (
          <p key={note} className="text-muted">
            {note}
          </p>
        ))}
      </div>
    </div>
  );
}
