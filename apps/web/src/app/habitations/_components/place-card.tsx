import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { FactCard } from '@/components/fact-card';
import type { CardTone } from '@/lib/card-tones';
import { distanceLabel, isFar } from '../_lib/nearby-services-format';

interface PlaceCardProps {
  icon: LucideIcon;
  tone: CardTone;
  label: string;
  distance: number | null;
  missing: string;
  detail?: string | undefined;
  children?: ReactNode;
}

export function PlaceCard({
  icon,
  tone,
  label,
  distance,
  missing,
  detail,
  children,
}: PlaceCardProps) {
  if (distance === null) {
    return <FactCard icon={icon} tone={tone} label={label} value={missing} />;
  }
  return (
    <FactCard
      icon={icon}
      tone={tone}
      label={label}
      value={distanceLabel(distance)}
      detail={detail}
      secondary={isFar(distance)}
    >
      {children}
    </FactCard>
  );
}
