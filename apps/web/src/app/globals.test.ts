import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(join(import.meta.dirname, 'globals.css'), 'utf8');

const TOKENS = new Map(
  [
    ...css
      .slice(0, css.indexOf('@theme'))
      .matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6});/g),
  ].map(([, name = '', value = '']) => [name, value]),
);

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

const LA_COUPE = {
  background: '#f3f7f8',
  'surface-raised': '#ffffff',
  'surface-sunken': '#e6eef1',
  foreground: '#1c2b30',
  muted: '#55666c',
  border: '#c9d2d5',
  accent: '#a8321f',
  sky: '#c5e2ea',
};

const DRAWINGS = {
  grass: '#4e7f45',
  'soil-top': '#b9804a',
  'soil-middle': '#8e5a33',
  'soil-deep': '#6e4426',
  water: '#5fa3bf',
  'wall-section': '#8c9aa0',
  facade: '#f4e7cf',
  insulation: '#e5c583',
  roof: '#c8402a',
};

const MOCKUP_TINTS = [
  'facade-pale',
  'roof-pale',
  'furniture',
  'facade-sand',
  'facade-pink',
  'facade-sage',
  'roof-slate',
  'lawn',
];

const TEXT_ON_SURFACE: [string, string][] = [
  ['foreground', 'background'],
  ['foreground', 'surface-raised'],
  ['foreground', 'surface-sunken'],
  ['foreground', 'sky'],
  ['muted', 'background'],
  ['muted', 'surface-raised'],
  ['muted', 'surface-sunken'],
  ['accent', 'background'],
  ['accent', 'surface-raised'],
  ['accent', 'surface-sunken'],
  ['accent', 'sky'],
  ['accent', 'warning-surface'],
  ['surface-raised', 'foreground'],
  ['warning', 'warning-surface'],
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

const ratio = (text: string, surface: string): number =>
  contrast(TOKENS.get(text) ?? '', TOKENS.get(surface) ?? '');

describe('design tokens', () => {
  it('defines every token of the design direction', () => {
    expect([...TOKENS.keys()].sort()).toEqual(
      [
        ...Object.keys(LA_COUPE),
        'warning',
        'warning-surface',
        ...TONE_TOKENS,
        ...LINE_TOKENS,
        ...Object.keys(DRAWINGS),
        ...MOCKUP_TINTS,
      ].sort(),
    );
  });

  it('takes the colors of La coupe', () => {
    expect(Object.fromEntries(Object.keys(LA_COUPE).map(tokenEntry))).toEqual(
      LA_COUPE,
    );
  });

  it('takes the drawing colors of La coupe', () => {
    expect(Object.fromEntries(Object.keys(DRAWINGS).map(tokenEntry))).toEqual(
      DRAWINGS,
    );
  });

  it.each([...Object.keys(DRAWINGS), ...MOCKUP_TINTS])(
    'gives the drawing token %s a Tailwind color',
    (token) => {
      expect(css).toContain(`--color-${token}: var(--${token});`);
    },
  );

  it('has a single light theme', () => {
    expect(css).toMatch(/color-scheme:\s*light;/);
    expect(css).not.toContain('prefers-color-scheme');
    expect(css).not.toMatch(/\bdark\b/);
  });

  it.each(
    [...TEXT_ON_SURFACE, ...TONE_TEXT].map(([text, surface]) => ({
      text,
      surface,
    })),
  )('reads $text on $surface at AA contrast', ({ text, surface }) => {
    expect(ratio(text, surface)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(LINE_TOKENS.filter((token) => token !== 'line-text'))(
    'reads the name of a transit line on %s at AA contrast',
    (line) => {
      expect(ratio('line-text', line)).toBeGreaterThanOrEqual(4.5);
    },
  );
});

function tokenEntry(name: string): [string, string | undefined] {
  return [name, TOKENS.get(name)];
}
