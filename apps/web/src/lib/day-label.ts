const day = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
});

export function dayLabel(isoDate: string): string {
  return day.format(new Date(`${isoDate}T00:00:00Z`));
}
