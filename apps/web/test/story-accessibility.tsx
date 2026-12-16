import { composeStories } from '@storybook/react';
import { cleanup, render } from '@testing-library/react';
import axe from 'axe-core';
import type { ComponentType } from 'react';
import { afterEach, expect, it } from 'vitest';

type StoryModule = Parameters<typeof composeStories>[0];

function storiesOf(
  modules: Record<string, StoryModule>,
): [string, ComponentType][] {
  return Object.entries(modules).flatMap(([file, module]) =>
    Object.entries<ComponentType>(composeStories(module)).map(
      ([name, Story]): [string, ComponentType] => [`${file} ${name}`, Story],
    ),
  );
}

export function itRendersEachStoryAccessibly(
  modules: Record<string, StoryModule>,
): void {
  afterEach(cleanup);

  it.each(storiesOf(modules))(
    '%s renders without accessibility issue',
    async (_, Story) => {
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
