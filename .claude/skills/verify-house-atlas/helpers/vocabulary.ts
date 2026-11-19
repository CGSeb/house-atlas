/** Commands of `pnpm verify`. The feature sheets may only use these (checked by `pnpm verify:check`). */
export const COMMANDS = [
  'launch',
  'doctor',
  'browser',
  'journey',
  'replay',
  'http',
  'db',
  'stop',
  'evidence',
  'teardown',
] as const;

/** Actions of `pnpm verify browser`. */
export const BROWSER_ACTIONS = [
  'goto',
  'click',
  'fill',
  'press',
  'expect-text',
  'expect-no-text',
  'expect-visible',
  'expect-value',
  'expect-url',
  'expect-painted',
  'expect-accessible',
  'expect-map-idle',
  'expect-map-view',
  'click-map',
  'snapshot',
  'screenshot',
] as const;

export type Command = (typeof COMMANDS)[number];
export type BrowserAction = (typeof BROWSER_ACTIONS)[number];

export const SERVICES = ['api', 'web'] as const;
