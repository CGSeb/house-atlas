/** Colors of the official energy label scale, shared by the map and the interface. */
export const ENERGY_COLORS = {
  A: '#319834',
  B: '#33cc31',
  C: '#cbfc34',
  D: '#f1e283',
  E: '#fbcc05',
  F: '#fc9935',
  G: '#fc0205',
} as const;

export const DPE_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;

export type DpeLetter = (typeof DPE_LETTERS)[number];

/** Colors of the official climate (greenhouse gas) label scale of the DPE. */
const CLIMATE_COLORS = {
  A: '#a3dbfc',
  B: '#8ab5d2',
  C: '#7692b1',
  D: '#5d6d8c',
  E: '#4c5271',
  F: '#3a3450',
  G: '#281b36',
} as const;

export const NO_LABEL_COLOR = '#b8bcc2';

export type LabelScale = 'energy' | 'climate';

const DARK_TEXT = '#000000';
const LIGHT_TEXT = '#ffffff';

/** Labels whose background is too dark for black text to keep a 4.5:1 contrast. */
const ON_DARK = { energy: [], climate: ['D', 'E', 'F', 'G'] } as const;

function colorOf(
  colors: Record<string, string>,
  label: string,
): string | undefined {
  return Object.entries(colors).find(([key]) => key === label)?.[1];
}

export function energyColor(label: string): string | undefined {
  return colorOf(ENERGY_COLORS, label);
}

/** Background and text colors of a label on its scale, or undefined for a value the scale does not hold. */
export function labelColors(
  label: string,
  scale: LabelScale,
): { background: string; text: string } | undefined {
  const background =
    scale === 'energy' ? energyColor(label) : colorOf(CLIMATE_COLORS, label);
  if (background === undefined) return undefined;
  const onDark: readonly string[] = ON_DARK[scale];
  return {
    background,
    text: onDark.includes(label) ? LIGHT_TEXT : DARK_TEXT,
  };
}

export function labelShare(count: number, total: number): string {
  const percent = total > 0 ? Math.round((count / total) * 100) : 0;
  return count > 0 && percent === 0 ? '< 1 %' : `${percent} %`;
}
