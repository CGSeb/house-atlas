/** Colors of the official energy label scale, shared by the map and the interface. */
export const ENERGY_COLORS = {
  A: '#319834',
  B: '#33cc31',
  C: '#cbfc34',
  D: '#fbfe06',
  E: '#fbcc05',
  F: '#fc9935',
  G: '#fc0205',
} as const;

export const NO_LABEL_COLOR = '#b8bcc2';

export function energyColor(label: string): string | undefined {
  return Object.entries(ENERGY_COLORS).find(([key]) => key === label)?.[1];
}
