import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { CARD_TONES, type CardTone } from '@/lib/card-tones';

interface FactCardProps {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  tone?: CardTone;
  secondary?: boolean;
  children?: ReactNode;
}

export function FactCard({
  icon: Icon,
  label,
  value,
  detail,
  tone = 'neutral',
  secondary = false,
  children,
}: FactCardProps) {
  const classes = CARD_TONES[tone];
  return (
    <div
      className={`grid h-full grid-cols-[2.5rem_1fr] content-start items-start gap-x-3 gap-y-1 rounded-xl p-3 ${classes.card}`}
    >
      <span
        className={`row-span-4 grid size-10 place-items-center rounded-lg ${classes.icon}`}
      >
        <Icon aria-hidden className="size-5" />
      </span>
      <span className={`text-sm ${classes.label}`}>{label}</span>
      <span
        className={`text-lg leading-tight font-extrabold tabular-nums ${secondary ? 'text-muted' : ''}`}
      >
        {value}
      </span>
      {detail === undefined ? null : (
        <span className={`text-sm ${classes.label}`}>{detail}</span>
      )}
      {children}
    </div>
  );
}
