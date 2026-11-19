const BUILDING_TYPES: Record<string, string> = {
  maison: 'Maison',
  appartement: 'Appartement',
  immeuble: 'Immeuble',
};

const area = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });
const day = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

export function buildingTypeLabel(type: string): string {
  return BUILDING_TYPES[type] ?? type;
}

export function areaLabel(squareMeters: number): string {
  return `${area.format(squareMeters)} m²`;
}

/** An ISO date (`2023-04-18`) as French readers write it (`18 avril 2023`). */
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
