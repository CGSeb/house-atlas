import type { Neighbourhood } from '@house-atlas/shared';
import { KeyFigure } from '@/components/key-figure';
import { Section } from '@/components/section';
import { formatWholeNumber } from '@/lib/count-format';
import { communeOf } from '@/lib/neighbourhood-summary';

type CommuneIdentity = Pick<Neighbourhood, 'communeName' | 'communeCode'>;

interface LivingStandardFigures {
  median: number | null;
  middleHalf: { from: number; to: number } | null;
  franceMedian: number;
  communeMedian?: number | null | undefined;
}

interface Tile {
  label: string;
  value: string;
  context: string;
}

const LEDE =
  'Le niveau de vie est le revenu d’un ménage après impôts et aides, ramené à une personne seule pour comparer des ménages de tailles différentes.';

const SOURCE =
  'Source : Insee, revenus des ménages 2021 (Filosofi). C’est la dernière année publiée par quartier.';

const UNIT = '€ par an';

const MEDIAN_CONTEXT =
  'La moitié des habitants a plus, l’autre moitié a moins.';
const MIDDLE_CONTEXT = 'Un quart des habitants a moins, un quart a plus.';
const COMMUNE_CONTEXT = 'Médiane de la commune.';
const FRANCE_CONTEXT = 'Médiane nationale.';

const NOT_PUBLISHED = {
  neighbourhood:
    'L’Insee ne publie pas le niveau de vie de ce quartier, par exemple parce que trop peu de ménages y vivent.',
  commune:
    'L’Insee ne publie pas le niveau de vie de cette commune, par exemple parce que trop peu de ménages y vivent.',
};

function areaTiles(livingStandard: LivingStandardFigures): Tile[] {
  const { median, middleHalf } = livingStandard;
  if (median === null) return [];
  const tiles: Tile[] = [
    {
      label: 'Niveau de vie médian',
      value: formatWholeNumber(median),
      context: MEDIAN_CONTEXT,
    },
  ];
  if (middleHalf !== null) {
    tiles.push({
      label: 'Moitié centrale des habitants',
      value: `${formatWholeNumber(middleHalf.from)} à ${formatWholeNumber(middleHalf.to)}`,
      context: MIDDLE_CONTEXT,
    });
  }
  return tiles;
}

function referenceTiles(
  livingStandard: LivingStandardFigures,
  commune: CommuneIdentity | undefined,
): Tile[] {
  const { communeMedian, franceMedian } = livingStandard;
  const tiles: Tile[] = [];
  if (
    commune !== undefined &&
    communeMedian !== null &&
    communeMedian !== undefined
  ) {
    tiles.push({
      label: communeOf(commune),
      value: formatWholeNumber(communeMedian),
      context: COMMUNE_CONTEXT,
    });
  }
  tiles.push({
    label: 'France métropolitaine',
    value: formatWholeNumber(franceMedian),
    context: FRANCE_CONTEXT,
  });
  return tiles;
}

function FigureGrid({ tiles }: { tiles: Tile[] }) {
  return (
    <div className="grid grid-cols-1 gap-2 min-[480px]:grid-cols-2 min-[960px]:grid-cols-4">
      {tiles.map(({ label, value, context }) => (
        <KeyFigure
          key={label}
          label={label}
          value={value}
          unit={UNIT}
          context={context}
        />
      ))}
    </div>
  );
}

export function LivingStandard({
  livingStandard,
  commune,
}: {
  livingStandard: LivingStandardFigures;
  commune?: CommuneIdentity | undefined;
}) {
  const { median } = livingStandard;
  const references = referenceTiles(livingStandard, commune);
  return (
    <Section id="niveau-de-vie" title="Niveau de vie" lede={LEDE}>
      <div className="text-sm">
        {median === null ? (
          <>
            <p>
              {commune === undefined
                ? NOT_PUBLISHED.commune
                : NOT_PUBLISHED.neighbourhood}
            </p>
            <div className="mt-3">
              <FigureGrid tiles={references} />
            </div>
          </>
        ) : (
          <FigureGrid tiles={[...areaTiles(livingStandard), ...references]} />
        )}
        <p className="mt-3 text-xs text-muted">{SOURCE}</p>
      </div>
    </Section>
  );
}
