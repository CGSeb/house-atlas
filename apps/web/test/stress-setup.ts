import { createHash } from 'node:crypto';
import { afterAll, expect, inject } from 'vitest';

const LONGEST_REACT_DELAY_MS = 40;

const seed = inject('stressSeed');
const file = (expect.getState().testPath ?? '').split('/apps/web/').at(-1);
const schedule = globalThis.setTimeout;
const cancel = globalThis.clearTimeout;
const pending = new Set<ReturnType<typeof setTimeout>>();
let calls = 0;

function nextDelay(): number {
  calls += 1;
  const digest = createHash('sha256')
    .update(`${seed}:${file}:${calls}`)
    .digest();
  return (digest.readUInt32BE(0) / 2 ** 32) * LONGEST_REACT_DELAY_MS;
}

Object.assign(globalThis, {
  setImmediate: (run: (...args: unknown[]) => void, ...args: unknown[]) => {
    const timer = schedule(() => {
      pending.delete(timer);
      run(...args);
    }, nextDelay());
    pending.add(timer);
    return timer;
  },
});

afterAll(() => {
  for (const timer of pending) cancel(timer);
});
