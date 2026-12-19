export type CardTone =
  | 'neutral'
  | 'warning'
  | 'energy'
  | 'building'
  | 'transport'
  | 'education'
  | 'health'
  | 'shops';

interface ToneClasses {
  card: string;
  icon: string;
  label: string;
  title: string;
}

export const CARD_TONES: Record<CardTone, ToneClasses> = {
  neutral: {
    card: 'bg-surface-sunken',
    icon: 'bg-surface-raised text-foreground',
    label: 'text-muted',
    title: 'text-muted',
  },
  warning: {
    card: 'bg-warning-surface text-warning',
    icon: 'bg-surface-raised text-accent',
    label: 'text-warning',
    title: 'text-warning',
  },
  energy: {
    card: 'bg-surface-sunken',
    icon: 'bg-tone-energy-surface text-tone-energy',
    label: 'text-muted',
    title: 'text-tone-energy',
  },
  building: {
    card: 'bg-surface-sunken',
    icon: 'bg-tone-building-surface text-tone-building',
    label: 'text-muted',
    title: 'text-tone-building',
  },
  transport: {
    card: 'bg-surface-sunken',
    icon: 'bg-tone-transport-surface text-tone-transport',
    label: 'text-muted',
    title: 'text-tone-transport',
  },
  education: {
    card: 'bg-surface-sunken',
    icon: 'bg-tone-education-surface text-tone-education',
    label: 'text-muted',
    title: 'text-tone-education',
  },
  health: {
    card: 'bg-surface-sunken',
    icon: 'bg-tone-health-surface text-tone-health',
    label: 'text-muted',
    title: 'text-tone-health',
  },
  shops: {
    card: 'bg-surface-sunken',
    icon: 'bg-tone-shops-surface text-tone-shops',
    label: 'text-muted',
    title: 'text-tone-shops',
  },
};
