import { composeStories } from '@storybook/react';
import { cleanup, render } from '@testing-library/react';
import axe from 'axe-core';
import type { ComponentType } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { VIEWPORTS } from '../.storybook/viewports';

type StoryModule = Parameters<typeof composeStories>[0];

type ComposedStory = ComponentType & { globals: unknown };

interface NamedStory {
  Story: ComponentType;
  width: number | undefined;
}

const storyGlobals = z.object({
  viewport: z.object({ value: z.string() }),
});

const viewportWidths = new Map(
  Object.entries(VIEWPORTS).map(([name, { styles }]) => [
    name,
    Number.parseInt(styles.width, 10),
  ]),
);

function viewportWidth(globals: unknown): number | undefined {
  const parsed = storyGlobals.safeParse(globals);
  return parsed.success
    ? viewportWidths.get(parsed.data.viewport.value)
    : undefined;
}

function storiesOf(
  modules: Record<string, StoryModule>,
): [string, NamedStory][] {
  return Object.entries(modules).flatMap(([file, module]) =>
    Object.entries<ComposedStory>(composeStories(module)).map(
      ([name, Story]): [string, NamedStory] => [
        `${file} ${name}`,
        { Story, width: viewportWidth(Story.globals) },
      ],
    ),
  );
}

function queryMatches(query: string, width: number): boolean {
  const min = /min-width:\s*(\d+)px/.exec(query)?.[1];
  const max = /max-width:\s*(\d+)px/.exec(query)?.[1];
  return (
    (min === undefined || width >= Number(min)) &&
    (max === undefined || width <= Number(max))
  );
}

function stubViewport(width: number): void {
  vi.stubGlobal('innerWidth', width);
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: queryMatches(query, width),
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}

export function itRendersEachStoryAccessibly(
  modules: Record<string, StoryModule>,
): void {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it.each(storiesOf(modules))(
    '%s renders without accessibility issue',
    async (_, { Story, width }) => {
      if (width !== undefined) stubViewport(width);
      const { container } = render(<Story />);
      expect(container.textContent).not.toBe('');
      const { violations } = await axe.run(container, {
        rules: { 'color-contrast': { enabled: false } },
      });
      expect(violations.map(({ id }) => id)).toEqual([]);
    },
  );
}

export type { StoryModule };
