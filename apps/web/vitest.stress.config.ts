import { defineConfig, mergeConfig } from 'vitest/config';
import base from './vitest.config';

export default mergeConfig(
  base,
  defineConfig({
    test: {
      globalSetup: ['./test/stress-seed.ts'],
      setupFiles: ['./test/stress-setup.ts'],
      sequence: { shuffle: true },
      testTimeout: 60_000,
      coverage: { enabled: false },
    },
  }),
);
