import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  export interface ProvidedContext {
    stressSeed: number;
  }
}

export default function setup(project: TestProject): void {
  project.provide('stressSeed', project.config.sequence.seed);
}
