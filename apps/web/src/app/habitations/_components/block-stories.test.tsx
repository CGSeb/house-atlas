/// <reference types="vite/client" />
import { describe } from 'vitest';
import {
  type StoryModule,
  itRendersEachStoryAccessibly,
} from '../../../../test/story-accessibility';

const modules = import.meta.glob<StoryModule>('./*.stories.tsx', {
  eager: true,
});

describe('dwelling sheet blocks', () => {
  itRendersEachStoryAccessibly(modules);
});
