import type { DiagnosisDetails } from '@house-atlas/shared';
import type { LucideIcon } from 'lucide-react';
import {
  AppWindow,
  BrickWall,
  Flame,
  Layers,
  ShowerHead,
  Warehouse,
  Wind,
} from 'lucide-react';
import { CardGroup } from '@/components/card-group';
import { FactCard } from '@/components/fact-card';
import {
  NOT_FILLED,
  energyLabel,
  heatingSystemLabel,
  insulationLabel,
  ventilationLabel,
} from '../_lib/diagnosis-details-format';

interface DetailCard {
  icon: LucideIcon;
  label: string;
  value: string | null;
  gender: keyof typeof NOT_FILLED;
  detail?: string | undefined;
}

function DetailsGroup({
  title,
  cards,
}: {
  title: string;
  cards: DetailCard[];
}) {
  return (
    <CardGroup title={title} tone="energy">
      {cards.map(({ icon, label, value, gender, detail }) => (
        <FactCard
          key={label}
          icon={icon}
          tone="energy"
          label={label}
          value={value ?? NOT_FILLED[gender]}
          detail={detail}
        />
      ))}
    </CardGroup>
  );
}

function wallCards({ insulation }: DiagnosisDetails): DetailCard[] {
  const card = (icon: LucideIcon, label: string, value: string | null) => ({
    icon,
    label,
    value,
    gender: 'feminine' as const,
  });
  return [
    card(BrickWall, 'Murs', insulationLabel(insulation.walls)),
    card(Warehouse, 'Toit', insulationLabel(insulation.roof)),
    card(Layers, 'Plancher bas', insulationLabel(insulation.floor)),
    card(AppWindow, 'Fenêtres', insulationLabel(insulation.windows)),
  ];
}

function equipmentCards(details: DiagnosisDetails): DetailCard[] {
  return [
    {
      icon: Flame,
      label: 'Chauffage',
      value: energyLabel(details.heating.energy),
      gender: 'masculine',
      detail: heatingSystemLabel(details.heating.system),
    },
    {
      icon: ShowerHead,
      label: 'Eau chaude',
      value: energyLabel(details.hotWaterEnergy),
      gender: 'masculine',
    },
    {
      icon: Wind,
      label: 'Ventilation',
      value: ventilationLabel(details.ventilation),
      gender: 'feminine',
    },
  ];
}

export function DiagnosisDetailsGroups({
  details,
}: {
  details: DiagnosisDetails;
}) {
  return (
    <>
      <DetailsGroup title="Isolation" cards={wallCards(details)} />
      <DetailsGroup
        title="Chauffage et ventilation"
        cards={equipmentCards(details)}
      />
    </>
  );
}
