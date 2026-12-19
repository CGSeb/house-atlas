import type { ReactNode } from 'react';

interface LegendBandProps {
  name: string;
  value: string;
  explanation: ReactNode;
}

export function LegendBand({ name, value, explanation }: LegendBandProps) {
  return (
    <div className="bg-foreground text-surface-raised">
      <div className="mx-auto grid max-w-[1200px] gap-x-8 gap-y-3 px-8 py-6 min-[960px]:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <p className="wrap-break-word">
          <span className="block text-sm leading-5">{name}</span>{' '}
          <span className="block text-3xl leading-9 font-extrabold tabular-nums">
            {value}
          </span>
        </p>
        <div className="space-y-2 leading-7">{explanation}</div>
      </div>
    </div>
  );
}
