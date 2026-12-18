import type { DwellingInternet, InternetAccess } from '@house-atlas/shared';
import { Cable, type LucideIcon, RadioTower, Satellite } from 'lucide-react';
import type { ReactNode } from 'react';
import { CardGroup } from '@/components/card-group';
import { FactCard } from '@/components/fact-card';
import {
  INTERNET_DATE,
  INTERNET_NOTE,
  INTERNET_UNKNOWN,
  downloadLabel,
  fibreOf,
  operatorsLabel,
  otherAccesses,
  partialLabel,
  technologyLabel,
} from '../_lib/internet-format';
import { MessageGroup } from './message-group';

const TITLE = 'Internet';

const ICONS: Record<InternetAccess['technology'], LucideIcon> = {
  fibre: Cable,
  cable: Cable,
  copper: Cable,
  fastRadio: RadioTower,
  radio: RadioTower,
  fixed4g: RadioTower,
  satellite: Satellite,
};

function detailOf(lines: (string | null)[]): ReactNode {
  const known = lines.filter((line) => line !== null);
  if (known.length === 0) return undefined;
  return known.map((line) => (
    <span key={line} className="block">
      {line}
    </span>
  ));
}

function FibreCard({ internet }: { internet: DwellingInternet }) {
  const fibre = fibreOf(internet);
  if (fibre === null) {
    return (
      <FactCard
        icon={Cable}
        label={technologyLabel('fibre')}
        value="Non disponible"
        detail={INTERNET_DATE}
      />
    );
  }
  const partial = partialLabel(fibre, internet);
  return (
    <FactCard
      icon={Cable}
      label={technologyLabel('fibre')}
      value={partial === null ? 'Disponible' : 'Disponible en partie'}
      detail={detailOf([
        partial,
        downloadLabel(fibre.download),
        operatorsLabel(fibre),
      ])}
    />
  );
}

function AccessCard({
  access,
  internet,
}: {
  access: InternetAccess;
  internet: DwellingInternet;
}) {
  return (
    <FactCard
      icon={ICONS[access.technology]}
      label={technologyLabel(access.technology)}
      value={downloadLabel(access.download)}
      detail={detailOf([
        partialLabel(access, internet),
        operatorsLabel(access),
      ])}
    />
  );
}

export function InternetGroup({
  internet,
}: {
  internet: DwellingInternet | null;
}) {
  if (internet === null) {
    return (
      <MessageGroup title={TITLE} message={INTERNET_UNKNOWN} tone="neutral" />
    );
  }
  return (
    <div>
      <CardGroup title={TITLE}>
        <FibreCard key="fibre" internet={internet} />
        {otherAccesses(internet).map((access) => (
          <AccessCard
            key={access.technology}
            access={access}
            internet={internet}
          />
        ))}
      </CardGroup>
      <p className="mt-2 text-muted">{INTERNET_NOTE}</p>
    </div>
  );
}
