import { type Browser, chromium } from 'playwright-core';
import type { RunState } from './state.ts';

/** Software WebGL, so MapLibre can draw in a headless browser without a GPU. */
export const LAUNCH_OPTIONS = {
  args: [
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
  ],
};

export async function connectBrowser(state: RunState): Promise<Browser> {
  return chromium.connect(`ws://127.0.0.1:${state.browserPort}/`, {
    headers: { 'x-playwright-launch-options': JSON.stringify(LAUNCH_OPTIONS) },
    timeout: 15_000,
  });
}
