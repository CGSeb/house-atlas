import { test as base } from '@playwright/test';
import { keepPageLocal } from './local-network.ts';

export const test = base.extend({
  context: async ({ context, baseURL }, use) => {
    if (baseURL === undefined) {
      throw new Error(
        'no app to test: run the suite with `pnpm test:browser` from the root',
      );
    }
    await keepPageLocal(context, baseURL);
    await use(context);
  },
});

export { expect } from '@playwright/test';
