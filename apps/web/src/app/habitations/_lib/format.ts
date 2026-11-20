const DWELLING_TYPES: Record<string, string> = {
  maison: 'Maison',
  appartement: 'Appartement',
  immeuble: 'Immeuble',
};

const wholeNumber = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 0,
});
const day = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
});

export function dwellingTypeLabel(type: string): string {
  return DWELLING_TYPES[type] ?? type;
}

/** An area rounded to the square meter (`79,6` gives `80 m²`). */
export function areaLabel(squareMeters: number): string {
  return `${wholeNumber.format(squareMeters)} m²`;
}

/** An ISO date (`2023-04-18`) as French readers write it (`18/04/2023`). */
export function dayLabel(isoDate: string): string {
  return day.format(new Date(`${isoDate}T00:00:00Z`));
}

/** A cadastral reference (`31044000CB0555`) as its section and number (`Section CB, n° 555`). */
export function parcelLabel(id: string): string {
  const parts = /^\d{5}\d{3}([0-9A-Z]{2})(\d{4})$/.exec(id);
  if (parts === null) return id;
  const [, section = '', number = ''] = parts;
  return `Section ${section.replace(/^0/, '')}, n° ${Number(number)}`;
}

/** How many other diagnoses an address has, said in full (`2 autres DPE publiés à cette adresse`). */
export function otherDiagnosesLabel(count: number): string {
  return count === 1
    ? '1 autre DPE publié à cette adresse'
    : `${count} autres DPE publiés à cette adresse`;
}

/** A source named in plain words, with the date its data was retrieved when it is known. */
export function sourceLabel(name: string, retrievedOn: string | null): string {
  return retrievedOn === null
    ? name
    : `${name}, données récupérées le ${dayLabel(retrievedOn)}`;
}

export function latestRetrieval(
  retrievedOn: Readonly<Record<string, string>>,
  sourceIds: readonly string[],
): string | null {
  const dates = sourceIds
    .map((id) => retrievedOn[id])
    .filter((date) => date !== undefined)
    .sort();
  return dates.at(-1) ?? null;
}
