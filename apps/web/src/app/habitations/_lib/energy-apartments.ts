import type {
  DwellingBuildingDetails,
  DwellingCollective,
} from '@house-atlas/shared';
import { formatWholeNumber, plural } from '@/lib/count-format';
import type { DpeLetter } from '@/lib/energy-labels';
import { displayableDwellingCount, presentLetters } from './collective-format';
import { UNKNOWN_LABEL } from './format';

type Labels = DwellingCollective['apartmentLabels'];
type Group = { letter: DpeLetter | null; count: number };

function distribute(groups: Group[], dwellings: number) {
  const cells = Math.min(dwellings, 80);
  const shares = groups.map(({ letter, count }, index) => ({
    letter,
    target: (cells * count) / dwellings,
    assigned: Number(letter !== null || (index === 0 && count > 0)),
  }));
  const remaining = cells - shares.reduce((sum, g) => sum + g.assigned, 0);
  for (let index = 0; index < remaining; index++) {
    const next = shares.reduce((a, b) =>
      a.target - a.assigned >= b.target - b.assigned ? a : b,
    );
    next.assigned++;
  }
  return shares;
}

function diagnoses(labels: Labels, dwellings: number) {
  const letters = presentLetters(labels.energy);
  const missing = labels.total - letters.reduce((sum, g) => sum + g.count, 0);
  const groups: Group[] = [
    ...letters,
    { letter: null, count: missing },
    { letter: null, count: dwellings - labels.total },
  ];
  const assigned = distribute(groups, dwellings);
  const marked = assigned
    .slice(0, -1)
    .flatMap(({ letter, assigned: count }) =>
      Array.from({ length: count }, () => letter),
    );
  const cells = Math.min(dwellings, 80);
  return marked.map((letter, index) => ({
    letter,
    cell: Math.floor(((index + 0.5) * cells) / marked.length),
  }));
}

function legend(
  { total, energy }: Labels,
  count: number | null,
  dwellings: number,
) {
  const letters = presentLetters(energy);
  const missing = total - letters.reduce((sum, g) => sum + g.count, 0);
  const value = letters
    .map((g) => `${formatWholeNumber(g.count)} ${g.letter}`)
    .join(', ');
  const subject = plural(total, 'appartement a', 'appartements ont');
  const outOf =
    count === null ? '' : `, sur ${formatWholeNumber(count)} logements`;
  const place = total === 1 ? 'Sa' : 'Leur';
  const parts = [
    `${subject} un diagnostic publié${outOf}.`,
    `${place} place dans l’immeuble n’est pas connue : le dessin est une illustration.`,
  ];
  if (missing > 0) parts.push(`${formatWholeNumber(missing)} sans étiquette.`);
  if (dwellings > 80) parts.push('Le dessin en montre 80.');
  return {
    id: 'cell',
    name: 'Logements diagnostiqués',
    value: value || UNKNOWN_LABEL,
    explanation: parts.join(' '),
  } as const;
}

export function energyApartments(
  collective: DwellingCollective,
  buildingDetails: DwellingBuildingDetails | null,
) {
  const count = displayableDwellingCount({ buildingDetails }, collective);
  const levels =
    buildingDetails?.levelCount ?? (count === null ? 4 : undefined);
  const labels = collective.apartmentLabels;
  const dwellings = count ?? Math.max(labels.total, 4 * (levels ?? 4));
  return {
    shape: {
      dwellings,
      ...(levels === undefined ? {} : { levels }),
      diagnoses: diagnoses(labels, dwellings),
    },
    legend: labels.total === 0 ? null : legend(labels, count, dwellings),
  };
}
