import type { TransitLine } from '@house-atlas/shared';
import {
  BusFront,
  CableCar,
  type LucideIcon,
  TrainFrontTunnel,
  TramFront,
} from 'lucide-react';

type Mode = TransitLine['mode'];

const MODES: Record<Mode, { name: string; icon: LucideIcon; color: string }> = {
  metro: { name: 'Métro', icon: TrainFrontTunnel, color: 'bg-line-metro' },
  tram: { name: 'Tram', icon: TramFront, color: 'bg-line-tram' },
  cableCar: {
    name: 'Téléphérique',
    icon: CableCar,
    color: 'bg-line-cable-car',
  },
  bus: { name: 'Bus', icon: BusFront, color: 'bg-line-bus' },
};

export function TransitLines({ lines }: { lines: readonly TransitLine[] }) {
  if (lines.length === 0) return null;
  return (
    <ul className="col-start-2 mt-1 flex flex-wrap gap-1">
      {lines.map(({ mode, name }) => {
        const { name: modeName, icon: Icon, color } = MODES[mode];
        return (
          <li
            key={`${mode}-${name}`}
            className={`inline-flex h-6 items-center gap-1 rounded px-1.5 text-xs font-semibold text-line-text ${color}`}
          >
            <Icon aria-hidden className="size-3.5" />
            <span className="sr-only">{modeName} </span>
            {name}
          </li>
        );
      })}
    </ul>
  );
}
