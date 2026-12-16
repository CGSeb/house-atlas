import type { Decorator, Preview } from '@storybook/nextjs-vite';
import { createElement } from 'react';
import '../src/app/globals.css';

function readableRules(sheet: CSSStyleSheet): CSSRule[] {
  try {
    return [...sheet.cssRules];
  } catch {
    return [];
  }
}

function nestedRules(rules: readonly CSSRule[]): CSSRule[] {
  return rules.flatMap((rule) =>
    rule instanceof CSSGroupingRule
      ? [rule, ...nestedRules([...rule.cssRules])]
      : [rule],
  );
}

function darkTokens(): Record<string, string> {
  const darkRules = nestedRules(
    [...document.styleSheets].flatMap(readableRules),
  )
    .filter(
      (rule): rule is CSSMediaRule =>
        rule instanceof CSSMediaRule &&
        rule.conditionText.includes('prefers-color-scheme: dark'),
    )
    .flatMap((rule) => [...rule.cssRules])
    .filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule);
  return Object.fromEntries(
    darkRules.flatMap(({ style }) =>
      [...style].map((name) => [name, style.getPropertyValue(name)]),
    ),
  );
}

const withTheme: Decorator = (Story, { globals }) =>
  globals['theme'] === 'dark'
    ? createElement(
        'div',
        {
          style: {
            ...darkTokens(),
            colorScheme: 'dark',
            background: 'var(--background)',
            color: 'var(--foreground)',
            padding: '1rem',
          },
        },
        createElement(Story),
      )
    : createElement(Story);

const preview: Preview = {
  parameters: { layout: 'centered' },
  globalTypes: {
    theme: {
      description: 'Color scheme',
      toolbar: { title: 'Theme', items: ['light', 'dark'] },
    },
  },
  initialGlobals: { theme: 'light' },
  decorators: [withTheme],
};

export default preview;
