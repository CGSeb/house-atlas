import type { LucideIcon } from 'lucide-react';

interface FactCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  detail?: string | undefined;
}

export function FactCard({ icon: Icon, label, value, detail }: FactCardProps) {
  return (
    <div className="grid grid-cols-[2.5rem_1fr] items-start gap-x-3 gap-y-1 rounded-xl bg-surface-sunken p-3">
      <span className="row-span-3 grid size-10 place-items-center rounded-lg bg-surface-raised text-accent">
        <Icon aria-hidden className="size-5" />
      </span>
      <span className="text-sm text-muted">{label}</span>
      <span className="text-xl leading-tight font-semibold tabular-nums">
        {value}
      </span>
      {detail === undefined ? null : (
        <span className="text-sm text-muted">{detail}</span>
      )}
    </div>
  );
}
