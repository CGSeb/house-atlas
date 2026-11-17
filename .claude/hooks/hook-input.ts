import { readFileSync } from 'node:fs';

export function readHookInput(): Record<string, unknown> {
  const parsed: unknown = JSON.parse(readFileSync(0, 'utf8'));
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return {};
  }
  return Object.fromEntries(Object.entries(parsed));
}

export function field(value: unknown, key: string): unknown {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }
  return Object.entries(value).find(([name]) => name === key)?.[1];
}

export const projectRoot = process.env['CLAUDE_PROJECT_DIR'] ?? process.cwd();
