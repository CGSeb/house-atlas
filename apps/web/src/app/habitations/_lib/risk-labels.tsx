import type {
  AddressRisks,
  AddressSuggestion,
  DisasterType,
  ListedRisk,
  PreventionPlan,
} from '@house-atlas/shared';
import type { ReactNode } from 'react';
import type { DrawingColumn } from '@/components/drawing-columns';
import { DisasterBricks } from '@/components/disaster-bricks';
import { DrawingRows } from '@/components/drawing-rows';
import type { DrawingRow } from '@/components/drawing-rows';
import { communeOf } from '@/lib/address-label';
import { plural } from '@/lib/count-format';
import { dayLabel } from '@/lib/day-label';
import type { RiskShape } from '@/lib/risks-layout';
import { MAX_RISKS } from '@/lib/risks-layout';

export const CLAY_EXPOSURES: Record<
  NonNullable<AddressRisks['clayExposure']>,
  string
> = {
  low: 'faible',
  medium: 'moyenne',
  high: 'forte',
};

const SEISMIC_ZONES = ['très faible', 'faible', 'modérée', 'moyenne', 'forte'];

const RADON_CLASSES = [
  'faible',
  'faible avec des facteurs aggravants',
  'significatif',
];

const GEORISQUES_REPORT =
  'https://www.georisques.gouv.fr/mes-risques/connaitre-les-risques-pres-de-chez-moi/rapport2';

const CLAY_EXPLANATION =
  'Un sol argileux gonfle quand il est humide et se rétracte quand il sèche, ce qui peut fissurer les maisons.';
const CLAY_ABSENT = 'Aucune zone d’exposition cartographiée à l’adresse.';
const RADON_EXPLANATION =
  'Le radon est un gaz radioactif naturel qui sort du sol et peut s’accumuler dans les bâtiments.';
const RADON_CLASS_TWO =
  'Potentiel faible, avec des facteurs qui peuvent faciliter son arrivée dans les bâtiments.';
export const SEISMIC_EXPLANATION =
  'La France est découpée en 5 zones de sismicité, qui fixent les règles de construction parasismique.';
const RECENSED =
  'Risque recensé pour la commune. Cette source ne dit pas s’il concerne l’adresse.';
const NOTHING_NATURAL = 'Aucun risque naturel recensé pour la commune.';
const NOTHING_TECHNOLOGICAL =
  'Aucun risque technologique recensé pour la commune.';
const ORDER_EXPLANATION =
  'Un arrêté de catastrophe naturelle reconnaît qu’un événement a causé des dégâts exceptionnels dans la commune ; il permet aux sinistrés d’être indemnisés par leur assurance.';
const PPR_EXPLANATION =
  'Un plan de prévention des risques (PPR) délimite les zones exposées et y fixe des règles de construction.';
const NO_ORDER = 'Aucun arrêté de catastrophe naturelle publié pour la commune';
const NO_PLAN = 'Aucun plan de prévention des risques pour la commune';
const DISCLAIMER =
  'Ces informations ne remplacent pas l’état des risques obligatoire lors d’une vente ou d’une location.';

const SHAPES: Record<string, RiskShape> = { '11': 'water', '23': 'dam' };

function georisquesReportUrl(
  address: AddressSuggestion,
  communeCode: string,
): string {
  const query = new URLSearchParams({
    typeForm: 'adresse',
    codeInsee: communeCode,
    lon: String(address.longitude),
    lat: String(address.latitude),
    adresse: address.label,
  });
  return `${GEORISQUES_REPORT}?${query}`;
}

const typographic = (text: string): string => text.replaceAll("'", '’');

const lowerFirst = (text: string): string =>
  text.charAt(0).toLocaleLowerCase('fr-FR') + text.slice(1);

const upperFirst = (text: string): string =>
  text.charAt(0).toLocaleUpperCase('fr-FR') + text.slice(1);

export function clayValue(exposure: AddressRisks['clayExposure']): string {
  return exposure === null
    ? 'Aucune zone cartographiée'
    : `Exposition ${CLAY_EXPOSURES[exposure]}`;
}

export function clayExplanation(
  exposure: AddressRisks['clayExposure'],
): string {
  return exposure === null
    ? `${CLAY_ABSENT} ${CLAY_EXPLANATION}`
    : CLAY_EXPLANATION;
}

export function seismicValue(seismicZone: number | null): string {
  return seismicZone === null
    ? 'Non renseignée'
    : `Zone ${seismicZone}, ${SEISMIC_ZONES[seismicZone - 1] ?? ''}`;
}

export function radonValue(radonClass: number | null): string {
  return radonClass === null
    ? 'Non renseigné'
    : `${radonClass}, ${RADON_CLASSES[radonClass - 1] ?? ''}`;
}

export function radonExplanation(radonClass: number | null): string {
  return radonClass === 2
    ? `${RADON_CLASS_TWO} ${RADON_EXPLANATION}`
    : RADON_EXPLANATION;
}

export function listedRisks(risks: AddressRisks): ListedRisk[] {
  return [...risks.naturalRisks, ...risks.technologicalRisks];
}

export function listedRiskName({ label }: ListedRisk): string {
  return typographic(label);
}

export function listedRiskExplanation({ subtypes }: ListedRisk): string {
  if (subtypes.length === 0) return RECENSED;
  const sentence = subtypes
    .map((subtype, index) =>
      index === 0 ? upperFirst(subtype) : lowerFirst(subtype),
    )
    .join(', ');
  return typographic(`${sentence}. ${RECENSED}`);
}

export function nothingListedExplanation(): string {
  return `${NOTHING_NATURAL} ${NOTHING_TECHNOLOGICAL}`;
}

export function riskShapeOf(code: string): RiskShape {
  return SHAPES[code] ?? 'sign';
}

export function communePlace(
  address: AddressSuggestion,
  irisName: string | null,
): string {
  const name = irisName?.trim() || communeOf(address.label);
  return name === null ? 'dans la commune' : `à ${name}`;
}

function disasterEnd({ orders, latestPublishedOn }: DisasterType): string {
  const year = latestPublishedOn.slice(0, 4);
  return orders === 1 ? `en ${year}` : `le dernier en ${year}`;
}

function planStateLabel({
  state,
  approvedOn,
}: Pick<PreventionPlan, 'state' | 'approvedOn'>): string {
  if (state === 'inPreparation') return 'en cours d’élaboration';
  return approvedOn === null
    ? 'en vigueur'
    : `approuvé le ${dayLabel(approvedOn)}`;
}

function planRow(plan: PreventionPlan): DrawingRow {
  const label =
    plan.risks.length === 0
      ? plan.name
      : `${plan.name}, ${plan.risks.join(', ')}`;
  return {
    label: typographic(label),
    value: planStateLabel(plan),
  };
}

function overflowRow({ label, subtypes }: ListedRisk): DrawingRow {
  return { label: typographic(label), value: typographic(subtypes.join(', ')) };
}

function absentSentences(risks: AddressRisks): string[] {
  const sentences: string[] = [];
  if (risks.naturalRisks.length === 0) sentences.push(NOTHING_NATURAL);
  if (risks.technologicalRisks.length === 0)
    sentences.push(NOTHING_TECHNOLOGICAL);
  return sentences;
}

export function warningAndLink(
  address: AddressSuggestion,
  communeCode: string,
): ReactNode {
  return (
    <>
      <p>{DISCLAIMER}</p>
      <p>
        <a
          href={georisquesReportUrl(address, communeCode)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground underline"
        >
          Voir le rapport Géorisques de cette adresse (nouvel onglet)
        </a>
      </p>
    </>
  );
}

function otherRisksColumn(overflow: ListedRisk[], absent: string[]) {
  return {
    key: 'autres-risques',
    title: 'Autres risques recensés',
    fold: {
      name: 'Autres risques recensés',
      value: plural(overflow.length, 'risque', 'risques'),
    },
    body: {
      text: (
        <>
          <DrawingRows rows={overflow.map(overflowRow)} />
          {absent.map((sentence) => (
            <p key={sentence}>{sentence}</p>
          ))}
        </>
      ),
    },
  } satisfies DrawingColumn;
}

function listedRisksColumn(absent: string[]) {
  return {
    key: 'risques-recenses',
    title: 'Risques recensés',
    body: { text: absent[0] },
  } satisfies DrawingColumn;
}

function disastersColumn(risks: AddressRisks, place: string): DrawingColumn {
  const orders = risks.disasters.reduce(
    (total, { orders }) => total + orders,
    0,
  );
  if (orders === 0) {
    return {
      key: 'catastrophes',
      title: `Catastrophes naturelles ${place}`,
      body: { text: NO_ORDER },
    };
  }
  const title = `${plural(orders, 'arrêté', 'arrêtés')} de catastrophe naturelle ${place} depuis 1982`;
  return {
    key: 'catastrophes',
    title,
    fold: {
      name: `Catastrophes naturelles ${place} depuis 1982`,
      value: plural(orders, 'arrêté', 'arrêtés'),
    },
    body: {
      text: (
        <>
          <p>{ORDER_EXPLANATION}</p>
          <DisasterBricks rows={risks.disasters.map(disasterRow)} />
        </>
      ),
    },
  };
}

function disasterRow(disaster: DisasterType) {
  return {
    name: disaster.label,
    count: disaster.orders,
    end: disasterEnd(disaster),
  };
}

function plansColumn(
  risks: AddressRisks,
  address: AddressSuggestion,
  wide: boolean,
): DrawingColumn {
  const tail = wide ? warningAndLink(address, risks.communeCode) : null;
  if (risks.preventionPlans.length === 0) {
    return {
      key: 'plans',
      title: 'Plans de prévention',
      body: {
        text: (
          <>
            <p>{NO_PLAN}</p>
            {tail}
          </>
        ),
      },
    };
  }
  return {
    key: 'plans',
    title: 'Plans de prévention',
    fold: {
      name: 'Plans de prévention',
      value: plural(risks.preventionPlans.length, 'plan', 'plans'),
    },
    body: {
      text: (
        <>
          <p>{PPR_EXPLANATION}</p>
          <DrawingRows rows={risks.preventionPlans.map(planRow)} />
          {tail}
        </>
      ),
    },
  };
}

export function risksColumns(
  risks: AddressRisks,
  address: AddressSuggestion,
  place: string,
  wide: boolean,
): DrawingColumn[] {
  const columns: DrawingColumn[] = [];
  const overflow = listedRisks(risks).slice(MAX_RISKS);
  const absent = absentSentences(risks);
  if (overflow.length > 0) columns.push(otherRisksColumn(overflow, absent));
  else if (absent.length === 1) columns.push(listedRisksColumn(absent));
  columns.push(disastersColumn(risks, place));
  columns.push(plansColumn(risks, address, wide));
  return columns;
}
