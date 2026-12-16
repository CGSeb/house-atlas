import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(join(import.meta.dirname, 'globals.css'), 'utf8');

function tokensOf(block: string): Map<string, string> {
  return new Map(
    [...block.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6});/g)].map(
      ([, name = '', value = '']) => [name, value],
    ),
  );
}

const darkStart = css.indexOf('@media (prefers-color-scheme: dark)');
const THEMES = {
  light: tokensOf(css.slice(0, css.indexOf('@theme'))),
  dark: tokensOf(css.slice(darkStart)),
};

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.039_28
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort(
    (a, b) => b - a,
  );
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

const TEXT_ON_SURFACE: [string, string][] = [
  ['foreground', 'background'],
  ['foreground', 'surface-raised'],
  ['foreground', 'surface-sunken'],
  ['muted', 'background'],
  ['muted', 'surface-raised'],
  ['muted', 'surface-sunken'],
  ['accent', 'background'],
  ['accent', 'surface-raised'],
  ['accent', 'surface-sunken'],
  ['warning', 'warning-surface'],
  ['background', 'accent'],
];

const TONES = [
  'energy',
  'building',
  'transport',
  'education',
  'health',
  'shops',
] as const;

const TONE_TOKENS = TONES.flatMap((tone) => [
  `tone-${tone}`,
  `tone-${tone}-surface`,
]);

const TONE_TEXT: [string, string][] = TONES.flatMap(
  (tone): [string, string][] => [
    [`tone-${tone}`, `tone-${tone}-surface`],
    [`tone-${tone}`, 'surface-raised'],
    ['foreground', `tone-${tone}-surface`],
    ['muted', `tone-${tone}-surface`],
  ],
);

const LINE_TOKENS = [
  'line-text',
  'line-metro',
  'line-tram',
  'line-cable-car',
  'line-bus',
];

const THEMED_TOKENS = [
  'accent',
  'background',
  'border',
  'foreground',
  'muted',
  'surface-raised',
  'surface-sunken',
  'warning',
  'warning-surface',
  ...TONE_TOKENS,
];

const ratioIn = (
  tokens: Map<string, string>,
  text: string,
  surface: string,
): number => contrast(tokens.get(text) ?? '', tokens.get(surface) ?? '');

describe('design tokens', () => {
  it('defines every token of the design direction in the light theme', () => {
    expect([...THEMES.light.keys()].sort()).toEqual(
      [...THEMED_TOKENS, ...LINE_TOKENS].sort(),
    );
  });

  it('redefines every themed token in the dark theme', () => {
    expect([...THEMES.dark.keys()].sort()).toEqual([...THEMED_TOKENS].sort());
  });

  it.each(
    Object.entries(THEMES).flatMap(([theme, tokens]) =>
      [...TEXT_ON_SURFACE, ...TONE_TEXT].map(([text, surface]) => ({
        theme,
        text,
        surface,
        ratio: ratioIn(tokens, text, surface),
      })),
    ),
  )(
    'reads $text on $surface in the $theme theme at AA contrast',
    ({ ratio }) => {
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each(LINE_TOKENS.filter((token) => token !== 'line-text'))(
    'reads the name of a transit line on %s at AA contrast',
    (line) => {
      expect(ratioIn(THEMES.light, 'line-text', line)).toBeGreaterThanOrEqual(
        4.5,
      );
    },
  );
});
