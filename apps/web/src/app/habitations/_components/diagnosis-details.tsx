import type { LucideIcon } from 'lucide-react';
import {
  AppWindow,
  BrickWall,
  Building2,
  Euro,
  Flame,
  Gauge,
  House,
  Layers,
  ShowerHead,
  Snowflake,
  Sun,
  Warehouse,
  Wind,
} from 'lucide-react';
import { Callout } from '@/components/callout';
import { CardGroup } from '@/components/card-group';
import { FactCard } from '@/components/fact-card';
import { CARD_TONES } from '@/lib/card-tones';
import {
  BUILDING_COST,
  type DescribedDiagnosis,
  EMPTY_GROUP,
  NOT_FILLED,
  ORIGIN_NOTES,
  airConditioningLabel,
  annualCostLabel,
  consumptionLabel,
  energyLabel,
  heatingSystemLabel,
  insulationLabel,
  summerComfortLabel,
  ventilationLabel,
} from '../_lib/diagnosis-details-format';

interface DetailCard {
  icon: LucideIcon;
  label: string;
  value: string | null;
  gender: keyof typeof NOT_FILLED;
  detail?: string | undefined;
  detailWhenMissing?: string | undefined;
}

function DetailsGroup({
  title,
  cards,
  empty,
}: {
  title: string;
  cards: DetailCard[];
  empty: boolean;
}) {
  if (empty)
    return (
      <div>
        <h3
          className={`mb-2 text-sm font-semibold tracking-wide uppercase ${CARD_TONES.energy.title}`}
        >
          {title}
        </h3>
        <p>{EMPTY_GROUP}</p>
      </div>
    );
  return (
    <CardGroup title={title} tone="energy">
      {cards.map(
        ({ icon, label, value, gender, detail, detailWhenMissing }) => (
          <FactCard
            key={label}
            icon={icon}
            tone="energy"
            label={label}
            value={value ?? NOT_FILLED[gender]}
            detail={value === null ? detailWhenMissing : detail}
          />
        ),
      )}
    </CardGroup>
  );
}

const allMissing = (cards: DetailCard[]): boolean =>
  cards.every(({ value }) => value === null);

function insulationCards({ insulation }: DescribedDiagnosis['details']) {
  const card = (icon: LucideIcon, label: string, value: string | null) => ({
    icon,
    label,
    value,
    gender: 'feminine' as const,
  });
  return [
    card(House, 'Ensemble du logement', insulationLabel(insulation.overall)),
    card(BrickWall, 'Murs', insulationLabel(insulation.walls)),
    card(Warehouse, 'Toit', insulationLabel(insulation.roof)),
    card(Layers, 'Plancher bas', insulationLabel(insulation.floor)),
    card(AppWindow, 'Fenêtres', insulationLabel(insulation.windows)),
  ];
}

function equipmentCards(details: DescribedDiagnosis['details']): DetailCard[] {
  const system = heatingSystemLabel(details.heating.system);
  return [
    {
      icon: Flame,
      label: 'Chauffage',
      value: energyLabel(details.heating.energy),
      gender: 'masculine',
      detail: system,
      detailWhenMissing: system,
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
    {
      icon: Snowflake,
      label: 'Climatisation',
      value: airConditioningLabel(details.airConditioning),
      gender: 'feminine',
    },
    {
      icon: Sun,
      label: 'Confort d’été',
      value: summerComfortLabel(details.summerComfort),
      gender: 'masculine',
      detail: 'Selon l’isolation, l’inertie et les protections solaires',
    },
  ];
}

function consumptionCards({
  details,
  origin,
}: DescribedDiagnosis): DetailCard[] {
  return [
    {
      icon: Gauge,
      label: 'Consommation',
      value: consumptionLabel(details.primaryEnergyPerSquareMeter),
      gender: 'feminine',
      detail:
        'Énergie primaire : chauffage, eau chaude, climatisation, éclairage et ventilation',
    },
    {
      icon: Euro,
      label: 'Coût annuel',
      value: annualCostLabel(details.annualCost, origin),
      gender: 'masculine',
      detail:
        origin === 'building'
          ? undefined
          : 'Estimation du DPE pour un usage standard',
    },
  ];
}

const consumptionMissing = (cards: DetailCard[]): boolean =>
  cards.every(({ value }) => value === null || value === BUILDING_COST);

export function DiagnosisDetailsGroups({
  described,
}: {
  described: DescribedDiagnosis;
}) {
  const { details, origin } = described;
  const insulation = insulationCards(details);
  const equipment = equipmentCards(details);
  const consumption = consumptionCards(described);
  return (
    <>
      {origin === 'dwelling' ? null : (
        <Callout icon={Building2} tone="energy">
          <p>{ORIGIN_NOTES[origin]}</p>
        </Callout>
      )}
      <DetailsGroup
        title="Isolation"
        cards={insulation}
        empty={allMissing(insulation)}
      />
      <DetailsGroup
        title="Chauffage et ventilation"
        cards={equipment}
        empty={allMissing(equipment) && details.heating.system === null}
      />
      <DetailsGroup
        title="Consommation estimée"
        cards={consumption}
        empty={consumptionMissing(consumption)}
      />
    </>
  );
}
