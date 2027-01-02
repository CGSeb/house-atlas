/// <reference types="vite/client" />
import { readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import {
  type StoryModule,
  itRendersEachStoryAccessibly,
} from '../../test/story-accessibility';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: vi.fn<(href: string) => void>() }),
}));

/** Components that need a browser canvas or a server request: their parts have stories. */
const WITHOUT_STORY = new Set(['api-banner', 'france-map']);

const modules = import.meta.glob<StoryModule>('./*.stories.tsx', {
  eager: true,
});

describe('component library', () => {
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

  itRendersEachStoryAccessibly(modules);
});
