import type { Neighbourhood } from '@house-atlas/shared';
import { DistributionChart } from '@/components/distribution-chart';
import { Section } from '@/components/section';
import { periodLabel } from '@/lib/construction-periods';
import { formatWholeNumber } from '@/lib/count-format';

type Housing = Neighbourhood['housing'];
type Available = Extract<Housing, { status: 'available' }>;

export type HousingSubject = 'neighbourhood' | 'commune' | 'commune-split';

interface SubjectWords {
  title: string;
  inArea: string;
  missing: string;
}

const WORDS: Record<HousingSubject, SubjectWords> = {
  neighbourhood: {
    title: 'Logements du quartier',
    inArea: 'dans ce quartier',
    missing: 'Le recensement ne donne pas les logements de ce quartier.',
  },
  commune: {
    title: 'Logements de la commune',
    inArea: 'dans cette commune',
    missing: 'Le recensement ne donne pas les logements de cette commune.',
  },
  'commune-split': {
    title: 'Logements de la commune',
    inArea: 'dans cette commune',
    missing:
      'Le recensement ne donne pas les logements de tous les quartiers de cette commune.',
  },
};

type ChartRow = { label: string; count: number };

const rowsOf = (entries: readonly (readonly [string, number])[]): ChartRow[] =>
  entries.map(([label, count]) => ({ label, count }));

const totalOf = (rows: ChartRow[]): number =>
  rows.reduce((total, { count }) => total + count, 0);

function typeRows(housing: Available): ChartRow[] {
  const { houses, apartments, others } = housing.types;
  return rowsOf([
    ['Maisons', houses],
    ['Appartements', apartments],
    ['Autres', others],
  ]).filter(({ label, count }) => count > 0 || label !== 'Autres');
}

function useRows(housing: Available): ChartRow[] {
  return rowsOf([
    ['Résidences principales', housing.uses.main],
    ['Résidences secondaires ou occasionnelles', housing.uses.secondary],
    ['Logements vacants', housing.uses.vacant],
  ]);
}

function occupancyRows(housing: Available): ChartRow[] {
  return rowsOf([
    ['Propriétaires', housing.occupancies.owners],
    [
      'Locataires du privé, non meublé',
      housing.occupancies.unfurnishedPrivateTenants,
    ],
    ['Locataires HLM, non meublé', housing.occupancies.socialTenants],
    ['Locataires en meublé', housing.occupancies.furnishedTenants],
    ['Logés gratuitement', housing.occupancies.freeOccupants],
  ]);
}

function roomRows(housing: Available): ChartRow[] {
  return rowsOf([
    ['1 pièce', housing.rooms.one],
    ['2 pièces', housing.rooms.two],
    ['3 pièces', housing.rooms.three],
    ['4 pièces', housing.rooms.four],
    ['5 pièces ou plus', housing.rooms.fiveOrMore],
  ]);
}

function periodRows(housing: Available): ChartRow[] {
  return housing.constructionPeriods.map(({ from, to, count }) => ({
    label: periodLabel({ from, to }),
    count,
  }));
}

const SOURCE =
  'Source : Insee, recensement de la population 2023. Les chiffres sont des estimations arrondies.';

function Unreliable({ inArea }: { inArea: string }) {
  return (
    <p className="mt-2">
      Estimation moins précise {inArea} : l’Insee conseille de lire ces chiffres
      avec prudence.
    </p>
  );
}

function Insufficient({ inArea }: { inArea: string }) {
  return (
    <p>Données insuffisantes : moins de 30 résidences principales {inArea}.</p>
  );
}

function Distributions({ housing }: { housing: Available }) {
  const types = typeRows(housing);
  const uses = useRows(housing);
  const occupancies = occupancyRows(housing);
  const rooms = roomRows(housing);
  const periods = periodRows(housing);
  return (
    <div className="grid grid-cols-1 gap-x-10 min-[960px]:grid-cols-2">
      <DistributionChart
        title="Type de logement"
        unit="logements"
        total={totalOf(types)}
        rows={types}
      />
      <DistributionChart
        title="Utilisation"
        unit="logements"
        total={totalOf(uses)}
        rows={uses}
      />
      <DistributionChart
        title="Occupation"
        unit="résidences principales"
        total={totalOf(occupancies)}
        rows={occupancies}
      />
      <DistributionChart
        title="Nombre de pièces"
        unit="résidences principales"
        total={totalOf(rooms)}
        rows={rooms}
      />
      <DistributionChart
        title="Période de construction"
        unit="résidences principales construites avant 2021"
        total={totalOf(periods)}
        rows={periods}
        emptyMessage="Aucune résidence principale construite avant 2021."
      />
    </div>
  );
}

export function HousingProfile({
  housing,
  subject,
}: {
  housing: Housing;
  subject: HousingSubject;
}) {
  const words = WORDS[subject];
  return (
    <Section id="logements" title={words.title}>
      <div className="text-sm">
        {housing.status === 'available' ? (
          <>
            <p>
              Environ {formatWholeNumber(housing.dwellings)} logements, dont{' '}
              {formatWholeNumber(housing.mainResidences)} résidences
              principales, c’est-à-dire habitées toute l’année.
            </p>
            {housing.reliable ? null : <Unreliable inArea={words.inArea} />}
            <Distributions housing={housing} />
          </>
        ) : housing.status === 'insufficient' ? (
          <Insufficient inArea={words.inArea} />
        ) : (
          <p>{words.missing}</p>
        )}
        <p className="mt-3 text-xs text-muted">{SOURCE}</p>
      </div>
    </Section>
  );
}
