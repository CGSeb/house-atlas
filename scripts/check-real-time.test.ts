import { describe, expect, it } from 'vitest';
import { isCheckedFile, realTimeUses } from './check-real-time.ts';

const linesOf = (source: string): number[] =>
  realTimeUses(source).map(({ line }) => line);

describe('realTimeUses', () => {
  it.each([
    ['a promise', 'await new Promise((resolve) => setTimeout(resolve, 250));'],
    ['no delay', 'await new Promise((resolve) => setTimeout(resolve));'],
    ['window', 'await new Promise((r) => window.setTimeout(r, 5));'],
    ['a callback', 'await new Promise((r) => setTimeout(() => r(1), 5));'],
    ['a block', 'await new Promise<void>((r) => { setTimeout(r, 5); });'],
    ['Playwright', 'await page.waitForTimeout(500);'],
  ])('refuses a fixed wait written with %s', (_, source) => {
    expect(linesOf(source)).toEqual([1]);
  });

  it('refuses the promise timers of Node.js, renamed or not', () => {
    expect(
      linesOf(
        `import { setTimeout as sleep } from 'node:timers/promises';\nawait sleep(20);`,
      ),
    ).toEqual([2]);
    expect(
      linesOf(
        `import { setTimeout } from 'timers/promises';\nawait setTimeout(20);`,
      ),
    ).toEqual([2]);
  });

  it('refuses an upper bound on elapsed time', () => {
    expect(
      linesOf(
        'const start = Date.now();\nexpect(Date.now() - start).toBeLessThan(50);',
      ),
    ).toEqual([2]);
    expect(
      linesOf(
        'const spent = performance.now() - from;\nexpect(spent).toBeLessThanOrEqual(50);',
      ),
    ).toEqual([2]);
  });

  it('accepts a poll, a controlled clock and a timer that nothing waits for', () => {
    for (const source of [
      'while (!ready()) { await new Promise((r) => setTimeout(r, 50)); }',
      'vi.useFakeTimers();\nawait vi.advanceTimersByTimeAsync(1000);',
      'const timer = setTimeout(() => controller.abort(), 5000);',
      'const name = `test_${Date.now()}`;\nexpect(items.length).toBeLessThan(3);',
      'await waitFor(() => expect(status()).toBe("ready"));',
    ]) {
      expect(realTimeUses(source)).toEqual([]);
    }
  });
});

describe('isCheckedFile', () => {
  it('checks the tests, the stories and their helpers, not the code of the apps', () => {
    for (const path of [
      'apps/web/src/components/france-map.panel.test.tsx',
      'apps/web/src/components/map-panel.stories.tsx',
      'apps/web/test/maplibre-fake.ts',
      'apps/api/test/health.e2e-spec.ts',
      'apps/api/src/dwellings/dwellings.service.spec.ts',
      'tests/browser/map.ts',
      'scripts/check-real-time.test.ts',
    ]) {
      expect(isCheckedFile(path)).toBe(true);
    }
    expect(isCheckedFile('apps/web/src/lib/use-address-suggestions.ts')).toBe(
      false,
    );
  });
});
