import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { CARD_TONES, type CardTone } from '@/lib/card-tones';

interface CalloutProps {
  icon: LucideIcon;
  tone?: CardTone;
  children: ReactNode;
}

export function Callout({
  icon: Icon,
  tone = 'neutral',
  children,
}: CalloutProps) {
  const { icon } = CARD_TONES[tone];
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border px-4 py-3">
      <span
        className={`grid size-10 flex-none place-items-center rounded-lg ${icon}`}
      >
        <Icon aria-hidden className="size-5" />
      </span>
      <div>{children}</div>
    </div>
  );
}
