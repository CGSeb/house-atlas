/// <reference types="vite/client" />
import { readdirSync } from 'node:fs';
import { composeStories } from '@storybook/react';
import { cleanup, render } from '@testing-library/react';
import axe from 'axe-core';
import type { ComponentType } from 'react';
import { afterEach, describe, expect, it } from 'vitest';

/** Components that need a browser canvas or a server request: their parts have stories. */
const WITHOUT_STORY = new Set(['api-banner', 'france-map', 'situation-map']);

type StoryModule = Parameters<typeof composeStories>[0];

const modules = import.meta.glob<StoryModule>('./*.stories.tsx', {
  eager: true,
});

const stories = Object.entries(modules).flatMap(([file, module]) =>
  Object.entries<ComponentType>(composeStories(module)).map(
    ([name, Story]): [string, ComponentType] => [`${file} ${name}`, Story],
  ),
);

describe('component library', () => {
  afterEach(cleanup);

  it('has a story for every component', () => {
    const files = readdirSync(import.meta.dirname);
    const missing = files
      .filter((file) => /^[^.]+\.tsx$/.test(file))
      .map((file) => file.replace('.tsx', ''))
      .filter(
        (name) =>
          !WITHOUT_STORY.has(name) && !files.includes(`${name}.stories.tsx`),
      );
    expect(missing).toEqual([]);
  });

  it.each(stories)(
    '%s renders without accessibility issue',
    async (_, Story) => {
      const { container } = render(<Story />);
      expect(container.textContent).not.toBe('');
      // Colors are not computed here: contrast is checked in a real browser by `verify`.
      const { violations } = await axe.run(container, {
        rules: { 'color-contrast': { enabled: false } },
      });
      expect(violations.map(({ id }) => id)).toEqual([]);
    },
  );
});
