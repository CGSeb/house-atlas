import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isValidElement } from 'react';
import { describe, expect, it, vi } from 'vitest';

interface LoadedFont {
  className: string;
  variable: string;
  style: { fontFamily: string };
}

const { loadFont } = vi.hoisted(() => ({
  loadFont: vi.fn<(options: unknown) => LoadedFont>(() => ({
    className: 'bricolage',
    variable: 'bricolage-variable',
    style: { fontFamily: 'Bricolage Grotesque' },
  })),
}));

vi.mock('next/font/google', () => ({ Bricolage_Grotesque: loadFont }));

const { default: RootLayout } = await import('./layout');
const fontCalls = [...loadFont.mock.calls];

it('uses the sky, ink and roof colours of the house in the tab icon', () => {
  const icon = readFileSync(
    join(import.meta.dirname, '../../public/icon.svg'),
    'utf8',
  );
  const css = readFileSync(join(import.meta.dirname, 'globals.css'), 'utf8');

  for (const token of ['sky', 'foreground', 'roof']) {
    const colour = new RegExp(`--${token}: (#[a-f0-9]+);`).exec(css)?.[1];
    expect(icon).toContain(`fill="${colour}"`);
  }
});

describe('the site font', () => {
  it('serves Bricolage Grotesque in 400, 600 and 800 through next/font', () => {
    expect(fontCalls).toEqual([
      [
        {
          variable: '--font-bricolage-grotesque',
          subsets: ['latin'],
          weight: ['400', '600', '800'],
        },
      ],
    ]);
  });

  it('gives the page the font variable', () => {
    const page = RootLayout({ children: null, params: Promise.resolve({}) });

    expect(isValidElement<{ className: string }>(page)).toBe(true);
    expect(
      isValidElement<{ className: string }>(page) ? page.props.className : '',
    ).toContain('bricolage-variable');
  });

  it('writes the whole site in it and loads Geist no more', () => {
    const css = readFileSync(join(import.meta.dirname, 'globals.css'), 'utf8');

    expect(css).toContain('--font-sans: var(--font-bricolage-grotesque);');
    expect(css).toContain(
      'font-family: var(--font-bricolage-grotesque), system-ui, sans-serif;',
    );
    expect(css).not.toMatch(/geist/i);
  });
});
