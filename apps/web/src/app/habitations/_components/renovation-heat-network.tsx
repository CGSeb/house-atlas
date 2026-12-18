import type { BuildingHeatNetwork } from '@house-atlas/shared';
import { Heater, MapPinned } from 'lucide-react';
import { CardGroup } from '@/components/card-group';
import { FactCard } from '@/components/fact-card';
import {
  ESTIMATE_NOTE,
  MISSING_HEAT_NETWORK,
  PRIORITY_AREA,
  distanceValue,
  heatNetworkNotes,
  networkCardLabel,
  networkDetail,
} from '../_lib/heat-network-format';
import { MessageGroup } from './message-group';

const TITLE = 'Réseau de chaleur';

function Notes({ notes }: { notes: string[] }) {
  if (notes.length === 0) return null;
  return (
    <div className="space-y-2">
      {notes.map((note) => (
        <p key={note} className="text-muted">
          {note}
        </p>
      ))}
    </div>
  );
}

function NetworkCards({ heatNetwork }: { heatNetwork: BuildingHeatNetwork }) {
  const detail = networkDetail(heatNetwork);
  return (
    <CardGroup title={TITLE} tone="energy">
      <FactCard
        key="network"
        icon={Heater}
        tone="energy"
        label={networkCardLabel(heatNetwork)}
        value={distanceValue(heatNetwork)}
        {...(detail === null ? {} : { detail })}
      />
      {heatNetwork.priorityArea ? (
        <FactCard
          key="priority"
          icon={MapPinned}
          tone="energy"
          label="Périmètre prioritaire"
          value={PRIORITY_AREA.value}
          detail={PRIORITY_AREA.detail}
        />
      ) : null}
    </CardGroup>
  );
}

export function HeatNetworkGroup({
  heatNetwork,
}: {
  heatNetwork: BuildingHeatNetwork | null;
}) {
  if (heatNetwork === null) {
    return (
      <div className="space-y-4">
        <MessageGroup title={TITLE} message={MISSING_HEAT_NETWORK} />
        <Notes notes={[ESTIMATE_NOTE]} />
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <NetworkCards heatNetwork={heatNetwork} />
      <Notes notes={heatNetworkNotes(heatNetwork)} />
    </div>
  );
}
